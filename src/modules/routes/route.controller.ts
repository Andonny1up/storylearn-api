import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import envs from '../../config/env';
import routeService from './route.service';
import { AuthenticatedRequest } from '../../shared/middlewares/authGuard';

const getOptionalUserId = (req: Request): number | undefined => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        if (!token) return undefined;
        try {
            const payload = jwt.verify(token, envs.JWT_SECRET as string) as any;
            return payload.userId;
        } catch (error) {
            // Ignorar errores de token en rutas públicas
        }
    }
    return undefined;
};

class RouteController {
    async list(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = getOptionalUserId(req);
            const routes = await routeService.listActiveRoutes(userId);
            res.status(200).json({
                status: 'success',
                routes,
            });
        } catch (error) {
            next(error);
        }
    }

    async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            const userId = getOptionalUserId(req);
            const route = await routeService.getRouteDetail(id, userId);
            res.status(200).json({
                status: 'success',
                route,
            });
        } catch (error) {
            next(error);
        }
    }

    async enroll(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const pathId = Number(req.params.id);
            const userId = req.user!.id;
            const result = await routeService.enrollUser(userId, pathId);
            res.status(200).json({
                status: 'success',
                ...result,
            });
        } catch (error) {
            next(error);
        }
    }

    async unenroll(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const pathId = Number(req.params.id);
            const userId = req.user!.id;
            const result = await routeService.unenrollUser(userId, pathId);
            res.status(200).json({
                status: 'success',
                ...result,
            });
        } catch (error) {
            next(error);
        }
    }

    async getMyRoutes(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user!.id;
            const routes = await routeService.getMyEnrolledRoutes(userId);
            res.status(200).json({
                status: 'success',
                routes,
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new RouteController();
