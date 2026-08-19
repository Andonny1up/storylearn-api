import { Plan, Subscription } from '@prisma/client';
export declare class SubscriptionRepository {
    findAllPlans(): Promise<Plan[]>;
    findPlanById(id: number): Promise<Plan | null>;
    findSubscriptionByUserId(userId: number): Promise<Subscription | null>;
    createOrUpdateSubscription(userId: number, planId: number, durationDays: number, paymentId?: string): Promise<Subscription>;
    renewSubscription(userId: number, durationDays: number): Promise<Subscription>;
    cancelSubscription(userId: number): Promise<Subscription>;
}
declare const _default: SubscriptionRepository;
export default _default;
//# sourceMappingURL=subscription.repository.d.ts.map