import subscriptionRepository from './subscription.repository';
import AppError from '../../shared/errors/AppError';
import { Plan, Subscription } from '@prisma/client';

class SubscriptionService {
    async getPlans(): Promise<Plan[]> {
        return subscriptionRepository.findAllPlans();
    }

    private formatSubscription(sub: Subscription & { plan?: Plan | null }) {
        let daysRemaining = 0;
        if (sub.endDate) {
            const diffMs = new Date(sub.endDate).getTime() - new Date().getTime();
            daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
        }
        return {
            ...sub,
            daysRemaining,
            days_remaining: daysRemaining,
        };
    }

    async getMySubscription(userId: number) {
        const sub = await subscriptionRepository.findSubscriptionByUserId(userId);
        if (!sub) throw new AppError(404, 'El usuario no tiene una suscripción activa');
        return this.formatSubscription(sub);
    }

    async createSubscription(userId: number, planId: number, paymentId?: string) {
        const plan = await subscriptionRepository.findPlanById(planId);
        if (!plan) throw new AppError(404, 'Plan no encontrado');

        const sub = await subscriptionRepository.createOrUpdateSubscription(
            userId,
            planId,
            plan.durationDays,
            paymentId
        );
        return this.formatSubscription(sub);
    }

    async renew(userId: number) {
        const sub = await subscriptionRepository.findSubscriptionByUserId(userId);
        if (!sub) throw new AppError(404, 'El usuario no tiene suscripción');
        if (!sub.autoRenew) throw new AppError(400, 'La renovación automática está deshabilitada');
        if (!sub.planId) throw new AppError(400, 'La suscripción no tiene un plan asignado');

        const plan = await subscriptionRepository.findPlanById(sub.planId);
        if (!plan) throw new AppError(404, 'Plan de la suscripción no encontrado');

        const renewedSub = await subscriptionRepository.renewSubscription(userId, plan.durationDays);
        return this.formatSubscription(renewedSub);
    }

    async cancel(userId: number) {
        const sub = await subscriptionRepository.findSubscriptionByUserId(userId);
        if (!sub) throw new AppError(404, 'El usuario no tiene suscripción');

        const cancelledSub = await subscriptionRepository.cancelSubscription(userId);
        return this.formatSubscription(cancelledSub);
    }
}

export default new SubscriptionService();
