import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../shared/middlewares/authGuard';
import subscriptionService from './subscription.service';

class SubscriptionController {
    async listPlans(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const authReq = req as AuthenticatedRequest;
            const user = authReq.user ? { id: authReq.user.id, email: authReq.user.email } : null;
            const plans = await subscriptionService.getPlans(user);
            res.status(200).json({
                status: 'success',
                plans,
            });
        } catch (error) {
            next(error);
        }
    }

    async getMySubscription(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user!.id;
            const data = await subscriptionService.getMySubscriptionStatus(userId);
            res.status(200).json({
                status: 'success',
                ...data,
            });
        } catch (error) {
            next(error);
        }
    }

    async blockDirectSelfActivation(_req: AuthenticatedRequest, res: Response): Promise<void> {
        res.status(403).json({
            status: 'error',
            message:
                'Las suscripciones Pro solo se activan automáticamente tras confirmar el pago en Gumroad.',
        });
    }

    async cancel(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user!.id;
            const result = await subscriptionService.getManageOrCancelInfo(userId);
            res.status(200).json({
                status: 'success',
                ...result,
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new SubscriptionController();
