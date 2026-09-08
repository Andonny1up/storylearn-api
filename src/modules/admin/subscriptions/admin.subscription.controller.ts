import { Request, Response, NextFunction } from 'express';
import adminSubscriptionService from './admin.subscription.service';

class AdminSubscriptionController {
    // --- PLANES ---
    async listPlans(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const plans = await adminSubscriptionService.listPlans();
            res.status(200).json({ status: 'success', plans });
        } catch (error) {
            next(error);
        }
    }

    async getPlan(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            const plan = await adminSubscriptionService.getPlanById(id);
            res.status(200).json({ status: 'success', plan });
        } catch (error) {
            next(error);
        }
    }

    async createPlan(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const plan = await adminSubscriptionService.createPlan(req.body);
            res.status(201).json({ status: 'success', plan });
        } catch (error) {
            next(error);
        }
    }

    async updatePlan(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            const plan = await adminSubscriptionService.updatePlan(id, req.body);
            res.status(200).json({ status: 'success', plan });
        } catch (error) {
            next(error);
        }
    }

    async deletePlan(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            await adminSubscriptionService.deletePlan(id);
            res.status(200).json({ status: 'success', message: 'Plan eliminado exitosamente' });
        } catch (error) {
            next(error);
        }
    }

    // --- SUSCRIPCIONES ---
    async listSubscriptions(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { isActive, planId, userId } = req.query;
            const filters: any = {};
            if (isActive !== undefined) filters.isActive = isActive === 'true';
            if (planId) filters.planId = Number(planId);
            if (userId) filters.userId = Number(userId);

            const subscriptions = await adminSubscriptionService.listSubscriptions(filters);
            res.status(200).json({ status: 'success', subscriptions });
        } catch (error) {
            next(error);
        }
    }

    async assignSubscription(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const subscription = await adminSubscriptionService.assignSubscription(req.body);
            res.status(201).json({ status: 'success', subscription });
        } catch (error) {
            next(error);
        }
    }

    async updateSubscription(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            const subscription = await adminSubscriptionService.updateSubscription(id, req.body);
            res.status(200).json({ status: 'success', subscription });
        } catch (error) {
            next(error);
        }
    }
}

export default new AdminSubscriptionController();
