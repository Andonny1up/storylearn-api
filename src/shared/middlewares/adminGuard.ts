import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import envs from '../../config/env';
import { prisma } from '../../config/database';
import AppError from '../errors/AppError';
import { AuthenticatedRequest } from './authGuard';

export interface AdminAuthenticatedRequest extends AuthenticatedRequest {
    user?: {
        id: number;
        email: string;
        isStaff: boolean;
        isSuperuser: boolean;
    };
}

export const adminGuard = async (req: AdminAuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return next(new AppError(401, 'No autorizado. Token no proporcionado.'));
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            return next(new AppError(401, 'No autorizado. Token inválido.'));
        }

        let payload: { userId: number; email: string };
        try {
            payload = jwt.verify(token, envs.JWT_SECRET) as { userId: number; email: string };
        } catch {
            return next(new AppError(401, 'No autorizado. Token expirado o inválido.'));
        }

        // Consultar el usuario en la base de datos para validar permisos reales y estado activo
        const user = await prisma.user.findUnique({
            where: { id: payload.userId },
            select: {
                id: true,
                email: true,
                isActive: true,
                isStaff: true,
                isSuperuser: true,
            },
        });

        if (!user || !user.isActive) {
            return next(new AppError(401, 'Usuario inactivo o no encontrado.'));
        }

        // Requiere ser staff o superusuario
        if (!user.isStaff && !user.isSuperuser) {
            return next(new AppError(403, 'Acceso denegado: se requieren permisos de administrador'));
        }

        req.user = {
            id: user.id,
            email: user.email,
            isStaff: user.isStaff,
            isSuperuser: user.isSuperuser,
        };

        next();
    } catch (error) {
        next(error);
    }
};
