import { prisma } from '../../../config/database';
import { Plan, Subscription, Prisma } from '@prisma/client';

class AdminSubscriptionRepository {
    // --- PLANES ---
    async findAllPlans(): Promise<(Plan & { _count: { subscriptions: number } })[]> {
        return prisma.plan.findMany({
            include: {
                _count: {
                    select: { subscriptions: true },
                },
            },
            orderBy: { price: 'asc' },
        });
    }

    async findPlanById(id: number): Promise<Plan | null> {
        return prisma.plan.findUnique({ where: { id } });
    }

    async findPlanByName(name: string): Promise<Plan | null> {
        return prisma.plan.findUnique({ where: { name } });
    }

    async createPlan(data: Prisma.PlanCreateInput): Promise<Plan> {
        return prisma.plan.create({ data });
    }

    async updatePlan(id: number, data: Prisma.PlanUpdateInput): Promise<Plan> {
        return prisma.plan.update({
            where: { id },
            data,
        });
    }

    async deletePlan(id: number): Promise<Plan> {
        return prisma.plan.delete({ where: { id } });
    }

    // --- SUSCRIPCIONES ---
    async findAllSubscriptions(filters: { isActive?: boolean; planId?: number; userId?: number }) {
        const whereClause: Prisma.SubscriptionWhereInput = {};

        if (filters.isActive !== undefined) whereClause.isActive = filters.isActive;
        if (filters.planId) whereClause.planId = filters.planId;
        if (filters.userId) whereClause.userId = filters.userId;

        return prisma.subscription.findMany({
            where: whereClause,
            include: {
                user: {
                    select: { id: true, email: true, username: true, firstName: true, lastName: true },
                },
                plan: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findSubscriptionById(id: number) {
        return prisma.subscription.findUnique({
            where: { id },
            include: {
                user: {
                    select: { id: true, email: true, username: true, firstName: true, lastName: true },
                },
                plan: true,
            },
        });
    }

    async findSubscriptionByUserId(userId: number) {
        return prisma.subscription.findUnique({
            where: { userId },
            include: { plan: true },
        });
    }

    async assignOrUpdateSubscription(
        userId: number,
        planId: number,
        durationDays: number,
        paymentId?: string
    ) {
        const startDate = new Date();
        const endDate = new Date(startDate.getTime() + durationDays * 24 * 60 * 60 * 1000);

        return prisma.subscription.upsert({
            where: { userId },
            update: {
                planId,
                startDate,
                endDate,
                isActive: true,
                autoRenew: true,
                paymentId: paymentId || null,
                renewedAt: new Date(),
            },
            create: {
                userId,
                planId,
                startDate,
                endDate,
                isActive: true,
                autoRenew: true,
                paymentId: paymentId || null,
            },
            include: {
                user: {
                    select: { id: true, email: true, username: true },
                },
                plan: true,
            },
        });
    }

    async updateSubscription(id: number, data: Prisma.SubscriptionUpdateInput) {
        return prisma.subscription.update({
            where: { id },
            data,
            include: {
                user: {
                    select: { id: true, email: true, username: true },
                },
                plan: true,
            },
        });
    }
}

export default new AdminSubscriptionRepository();
