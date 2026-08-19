import { prisma } from '../../config/database';
import { Plan, Subscription } from '@prisma/client';

export class SubscriptionRepository {
    async findAllPlans(): Promise<Plan[]> {
        return prisma.plan.findMany({
            orderBy: { price: 'asc' }
        });
    }

    async findPlanById(id: number): Promise<Plan | null> {
        return prisma.plan.findUnique({
            where: { id }
        });
    }

    async findSubscriptionByUserId(userId: number): Promise<Subscription | null> {
        return prisma.subscription.findUnique({
            where: { userId },
            include: { plan: true }
        });
    }

    async createOrUpdateSubscription(
        userId: number,
        planId: number,
        durationDays: number,
        paymentId?: string
    ): Promise<Subscription> {
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + durationDays);

        return prisma.subscription.upsert({
            where: { userId },
            update: {
                planId,
                startDate: new Date(),
                endDate,
                isActive: true,
                autoRenew: true,
                paymentId: paymentId || null,
            },
            create: {
                userId,
                planId,
                endDate,
                isActive: true,
                autoRenew: true,
                paymentId: paymentId || null,
            },
            include: { plan: true }
        });
    }

    async renewSubscription(userId: number, durationDays: number): Promise<Subscription> {
        const sub = await this.findSubscriptionByUserId(userId);
        if (!sub) throw new Error('No existe una suscripción activa para renovar');

        const endDate = new Date();
        endDate.setDate(endDate.getDate() + durationDays);

        return prisma.subscription.update({
            where: { userId },
            data: {
                endDate,
                renewedAt: new Date(),
                isActive: true,
            },
            include: { plan: true }
        });
    }

    async cancelSubscription(userId: number): Promise<Subscription> {
        return prisma.subscription.update({
            where: { userId },
            data: {
                isActive: false,
                autoRenew: false,
            },
            include: { plan: true }
        });
    }
}

export default new SubscriptionRepository();
