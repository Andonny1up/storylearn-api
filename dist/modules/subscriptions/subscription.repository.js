"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionRepository = void 0;
const database_1 = require("../../config/database");
class SubscriptionRepository {
    async findAllPlans() {
        return database_1.prisma.plan.findMany({
            orderBy: { price: 'asc' }
        });
    }
    async findPlanById(id) {
        return database_1.prisma.plan.findUnique({
            where: { id }
        });
    }
    async findSubscriptionByUserId(userId) {
        return database_1.prisma.subscription.findUnique({
            where: { userId },
            include: { plan: true }
        });
    }
    async createOrUpdateSubscription(userId, planId, durationDays, paymentId) {
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + durationDays);
        return database_1.prisma.subscription.upsert({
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
    async renewSubscription(userId, durationDays) {
        const sub = await this.findSubscriptionByUserId(userId);
        if (!sub)
            throw new Error('No existe una suscripción activa para renovar');
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + durationDays);
        return database_1.prisma.subscription.update({
            where: { userId },
            data: {
                endDate,
                renewedAt: new Date(),
                isActive: true,
            },
            include: { plan: true }
        });
    }
    async cancelSubscription(userId) {
        return database_1.prisma.subscription.update({
            where: { userId },
            data: {
                isActive: false,
                autoRenew: false,
            },
            include: { plan: true }
        });
    }
}
exports.SubscriptionRepository = SubscriptionRepository;
exports.default = new SubscriptionRepository();
//# sourceMappingURL=subscription.repository.js.map