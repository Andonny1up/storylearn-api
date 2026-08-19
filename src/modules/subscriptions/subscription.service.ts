import subscriptionRepository from './subscription.repository';
import AppError from '../../shared/errors/AppError';
import { Plan, Subscription } from '@prisma/client';

class SubscriptionService {
    async getPlans(): Promise<Plan[]> {
        return subscriptionRepository.findAllPlans();
    }

    async getMySubscription(userId: number): Promise<Subscription> {
        const sub = await subscriptionRepository.findSubscriptionByUserId(userId);
        if (!sub) throw new AppError(404, 'El usuario no tiene una suscripción activa');
        return sub;
    }

    async createSubscription(userId: number, planId: number, paymentId?: string): Promise<Subscription> {
        const plan = await subscriptionRepository.findPlanById(planId);
        if (!plan) throw new AppError(404, 'Plan no encontrado');

        return subscriptionRepository.createOrUpdateSubscription(
            userId,
            planId,
            plan.durationDays,
            paymentId
        );
    }

    async renew(userId: number): Promise<Subscription> {
        const sub = await subscriptionRepository.findSubscriptionByUserId(userId);
        if (!sub) throw new AppError(404, 'El usuario no tiene suscripción');
        if (!sub.autoRenew) throw new AppError(400, 'La renovación automática está deshabilitada');
        if (!sub.planId) throw new AppError(400, 'La suscripción no tiene un plan asignado');

        const plan = await subscriptionRepository.findPlanById(sub.planId);
        if (!plan) throw new AppError(404, 'Plan de la suscripción no encontrado');

        return subscriptionRepository.renewSubscription(userId, plan.durationDays);
    }

    async cancel(userId: number): Promise<Subscription> {
        const sub = await subscriptionRepository.findSubscriptionByUserId(userId);
        if (!sub) throw new AppError(404, 'El usuario no tiene suscripción');

        return subscriptionRepository.cancelSubscription(userId);
    }
}

export default new SubscriptionService();
