import { Plan, Prisma } from '@prisma/client';
declare class AdminSubscriptionRepository {
    findAllPlans(): Promise<(Plan & {
        _count: {
            subscriptions: number;
        };
    })[]>;
    findPlanById(id: number): Promise<Plan | null>;
    findPlanByName(name: string): Promise<Plan | null>;
    createPlan(data: Prisma.PlanCreateInput): Promise<Plan>;
    updatePlan(id: number, data: Prisma.PlanUpdateInput): Promise<Plan>;
    deletePlan(id: number): Promise<Plan>;
    findAllSubscriptions(filters: {
        isActive?: boolean;
        planId?: number;
        userId?: number;
    }): Promise<({
        plan: {
            id: number;
            name: string;
            price: Prisma.Decimal;
            durationDays: number;
            hasUnlimitedStories: boolean;
            hasAiConversation: boolean;
            maxStoriesPerMonth: number | null;
            description: string | null;
            createdAt: Date;
        } | null;
        user: {
            email: string;
            firstName: string | null;
            id: number;
            lastName: string | null;
            username: string;
        };
    } & {
        id: number;
        userId: number;
        planId: number | null;
        startDate: Date;
        endDate: Date | null;
        renewedAt: Date | null;
        isActive: boolean;
        autoRenew: boolean;
        paymentId: string | null;
        createdAt: Date;
        updatedAt: Date;
    })[]>;
    findSubscriptionById(id: number): Promise<({
        plan: {
            id: number;
            name: string;
            price: Prisma.Decimal;
            durationDays: number;
            hasUnlimitedStories: boolean;
            hasAiConversation: boolean;
            maxStoriesPerMonth: number | null;
            description: string | null;
            createdAt: Date;
        } | null;
        user: {
            email: string;
            firstName: string | null;
            id: number;
            lastName: string | null;
            username: string;
        };
    } & {
        id: number;
        userId: number;
        planId: number | null;
        startDate: Date;
        endDate: Date | null;
        renewedAt: Date | null;
        isActive: boolean;
        autoRenew: boolean;
        paymentId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }) | null>;
    findSubscriptionByUserId(userId: number): Promise<({
        plan: {
            id: number;
            name: string;
            price: Prisma.Decimal;
            durationDays: number;
            hasUnlimitedStories: boolean;
            hasAiConversation: boolean;
            maxStoriesPerMonth: number | null;
            description: string | null;
            createdAt: Date;
        } | null;
    } & {
        id: number;
        userId: number;
        planId: number | null;
        startDate: Date;
        endDate: Date | null;
        renewedAt: Date | null;
        isActive: boolean;
        autoRenew: boolean;
        paymentId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }) | null>;
    assignOrUpdateSubscription(userId: number, planId: number, durationDays: number, paymentId?: string): Promise<{
        plan: {
            id: number;
            name: string;
            price: Prisma.Decimal;
            durationDays: number;
            hasUnlimitedStories: boolean;
            hasAiConversation: boolean;
            maxStoriesPerMonth: number | null;
            description: string | null;
            createdAt: Date;
        } | null;
        user: {
            email: string;
            id: number;
            username: string;
        };
    } & {
        id: number;
        userId: number;
        planId: number | null;
        startDate: Date;
        endDate: Date | null;
        renewedAt: Date | null;
        isActive: boolean;
        autoRenew: boolean;
        paymentId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updateSubscription(id: number, data: Prisma.SubscriptionUpdateInput): Promise<{
        plan: {
            id: number;
            name: string;
            price: Prisma.Decimal;
            durationDays: number;
            hasUnlimitedStories: boolean;
            hasAiConversation: boolean;
            maxStoriesPerMonth: number | null;
            description: string | null;
            createdAt: Date;
        } | null;
        user: {
            email: string;
            id: number;
            username: string;
        };
    } & {
        id: number;
        userId: number;
        planId: number | null;
        startDate: Date;
        endDate: Date | null;
        renewedAt: Date | null;
        isActive: boolean;
        autoRenew: boolean;
        paymentId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
declare const _default: AdminSubscriptionRepository;
export default _default;
//# sourceMappingURL=admin.subscription.repository.d.ts.map