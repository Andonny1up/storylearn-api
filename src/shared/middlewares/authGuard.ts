import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import envs from '../../config/env';
import AppError from '../errors/AppError';

export interface AuthenticatedRequest extends Request {
    user?: {
        id: number;
        email: string;
    };
}

export const authGuard = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new AppError(401, 'No autorizado. Token no proporcionado.'));
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
        return next(new AppError(401, 'No autorizado. Token inválido.'));
    }

    try {
        const payload = jwt.verify(token, envs.JWT_SECRET) as { userId: number; email: string };
        req.user = {
            id: payload.userId,
            email: payload.email,
        };
        next();
    } catch (error) {
        return next(new AppError(401, 'No autorizado. Token expirado o inválido.'));
    }
};

/** Adjunta req.user si llega un JWT válido; si no hay token o es inválido, continúa como anónimo. */
export const optionalAuthGuard = (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next();
    }

    const token = authHeader.split(' ')[1];
    if (!token) return next();

    try {
        const payload = jwt.verify(token, envs.JWT_SECRET) as { userId: number; email: string };
        req.user = {
            id: payload.userId,
            email: payload.email,
        };
    } catch {
        // Ignorar token expirado/inválido en rutas opcionales
    }

    return next();
};
