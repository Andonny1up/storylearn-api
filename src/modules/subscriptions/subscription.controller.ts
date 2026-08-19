import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../shared/middlewares/authGuard';
import subscriptionService from './subscription.service';

class SubscriptionController {
    async listPlans(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const plans = await subscriptionService.getPlans();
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
            const subscription = await subscriptionService.getMySubscription(userId);
            res.status(200).json({
                status: 'success',
                subscription,
            });
        } catch (error) {
            next(error);
        }
    }

    async createSubscription(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user!.id;
            const { plan_id, payment_id } = req.body;

            const subscription = await subscriptionService.createSubscription(userId, Number(plan_id), payment_id);
            res.status(201).json({
                status: 'success',
                subscription,
            });
        } catch (error) {
            next(error);
        }
    }

    async renew(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user!.id;
            const subscription = await subscriptionService.renew(userId);
            res.status(200).json({
                status: 'success',
                subscription,
            });
        } catch (error) {
            next(error);
        }
    }

    async cancel(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user!.id;
            await subscriptionService.cancel(userId);
            res.status(200).json({
                status: 'success',
                message: 'Suscripción cancelada exitosamente',
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new SubscriptionController();
