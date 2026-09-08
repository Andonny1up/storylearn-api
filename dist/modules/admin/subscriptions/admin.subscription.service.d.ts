declare class AdminSubscriptionService {
    listPlans(): Promise<({
        id: number;
        name: string;
        price: import("@prisma/client-runtime-utils").Decimal;
        durationDays: number;
        hasUnlimitedStories: boolean;
        hasAiConversation: boolean;
        maxStoriesPerMonth: number | null;
        description: string | null;
        createdAt: Date;
    } & {
        _count: {
            subscriptions: number;
        };
    })[]>;
    getPlanById(id: number): Promise<{
        id: number;
        name: string;
        price: import("@prisma/client-runtime-utils").Decimal;
        durationDays: number;
        hasUnlimitedStories: boolean;
        hasAiConversation: boolean;
        maxStoriesPerMonth: number | null;
        description: string | null;
        createdAt: Date;
    }>;
    createPlan(data: {
        name: string;
        price: number;
        durationDays: number;
        hasUnlimitedStories?: boolean;
        hasAiConversation?: boolean;
        maxStoriesPerMonth?: number;
        description?: string;
    }): Promise<{
        id: number;
        name: string;
        price: import("@prisma/client-runtime-utils").Decimal;
        durationDays: number;
        hasUnlimitedStories: boolean;
        hasAiConversation: boolean;
        maxStoriesPerMonth: number | null;
        description: string | null;
        createdAt: Date;
    }>;
    updatePlan(id: number, data: {
        name?: string;
        price?: number;
        durationDays?: number;
        hasUnlimitedStories?: boolean;
        hasAiConversation?: boolean;
        maxStoriesPerMonth?: number | null;
        description?: string | null;
    }): Promise<{
        id: number;
        name: string;
        price: import("@prisma/client-runtime-utils").Decimal;
        durationDays: number;
        hasUnlimitedStories: boolean;
        hasAiConversation: boolean;
        maxStoriesPerMonth: number | null;
        description: string | null;
        createdAt: Date;
    }>;
    deletePlan(id: number): Promise<{
        id: number;
        name: string;
        price: import("@prisma/client-runtime-utils").Decimal;
        durationDays: number;
        hasUnlimitedStories: boolean;
        hasAiConversation: boolean;
        maxStoriesPerMonth: number | null;
        description: string | null;
        createdAt: Date;
    }>;
    listSubscriptions(filters: {
        isActive?: boolean;
        planId?: number;
        userId?: number;
    }): Promise<{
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
        daysRemaining: number;
        days_remaining: number;
        plan: {
            id: number;
            name: string;
            price: import("@prisma/client-runtime-utils").Decimal;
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
    }[]>;
    assignSubscription(data: {
        userId: number;
        planId: number;
        durationDays?: number;
        paymentId?: string;
    }): Promise<{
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
        daysRemaining: number;
        days_remaining: number;
        plan: {
            id: number;
            name: string;
            price: import("@prisma/client-runtime-utils").Decimal;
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
    }>;
    updateSubscription(id: number, data: {
        planId?: number;
        endDate?: string | Date;
        isActive?: boolean;
        autoRenew?: boolean;
        paymentId?: string | null;
    }): Promise<{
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
        daysRemaining: number;
        days_remaining: number;
        plan: {
            id: number;
            name: string;
            price: import("@prisma/client-runtime-utils").Decimal;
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
    }>;
}
declare const _default: AdminSubscriptionService;
export default _default;
//# sourceMappingURL=admin.subscription.service.d.ts.map