import { Plan } from '@prisma/client';
declare class SubscriptionService {
    getPlans(): Promise<Plan[]>;
    private formatSubscription;
    getMySubscription(userId: number): Promise<{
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
        plan?: Plan | null;
        daysRemaining: number;
        days_remaining: number;
    }>;
    createSubscription(userId: number, planId: number, paymentId?: string): Promise<{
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
        plan?: Plan | null;
        daysRemaining: number;
        days_remaining: number;
    }>;
    renew(userId: number): Promise<{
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
        plan?: Plan | null;
        daysRemaining: number;
        days_remaining: number;
    }>;
    cancel(userId: number): Promise<{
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
        plan?: Plan | null;
        daysRemaining: number;
        days_remaining: number;
    }>;
}
declare const _default: SubscriptionService;
export default _default;
//# sourceMappingURL=subscription.service.d.ts.map