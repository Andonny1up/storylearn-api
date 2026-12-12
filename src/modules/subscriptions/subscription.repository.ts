import { prisma } from '../../config/database';
import { Plan, Subscription } from '@prisma/client';

export class SubscriptionRepository {
    async findPublicPlans(): Promise<Plan[]> {
        return prisma.plan.findMany({
            where: { isPublic: true },
            orderBy: { price: 'asc' },
        });
    }

    async findAllPlans(): Promise<Plan[]> {
        return prisma.plan.findMany({
            orderBy: { price: 'asc' },
        });
    }

    async findPlanById(id: number): Promise<Plan | null> {
        return prisma.plan.findUnique({
            where: { id },
        });
    }

    async findPlanByName(name: string): Promise<Plan | null> {
        return prisma.plan.findUnique({
            where: { name },
        });
    }

    async findSubscriptionByUserId(userId: number): Promise<(Subscription & { plan: Plan | null }) | null> {
        return prisma.subscription.findUnique({
            where: { userId },
            include: { plan: true },
        });
    }

    async findUserForSubscription(userId: number) {
        return prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                isStaff: true,
                isSuperuser: true,
                subscription: {
                    include: { plan: true },
                },
            },
        });
    }
}

export default new SubscriptionRepository();
