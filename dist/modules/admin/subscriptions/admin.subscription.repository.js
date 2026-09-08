"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../../../config/database");
class AdminSubscriptionRepository {
    // --- PLANES ---
    async findAllPlans() {
        return database_1.prisma.plan.findMany({
            include: {
                _count: {
                    select: { subscriptions: true },
                },
            },
            orderBy: { price: 'asc' },
        });
    }
    async findPlanById(id) {
        return database_1.prisma.plan.findUnique({ where: { id } });
    }
    async findPlanByName(name) {
        return database_1.prisma.plan.findUnique({ where: { name } });
    }
    async createPlan(data) {
        return database_1.prisma.plan.create({ data });
    }
    async updatePlan(id, data) {
        return database_1.prisma.plan.update({
            where: { id },
            data,
        });
    }
    async deletePlan(id) {
        return database_1.prisma.plan.delete({ where: { id } });
    }
    // --- SUSCRIPCIONES ---
    async findAllSubscriptions(filters) {
        const whereClause = {};
        if (filters.isActive !== undefined)
            whereClause.isActive = filters.isActive;
        if (filters.planId)
            whereClause.planId = filters.planId;
        if (filters.userId)
            whereClause.userId = filters.userId;
        return database_1.prisma.subscription.findMany({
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
    async findSubscriptionById(id) {
        return database_1.prisma.subscription.findUnique({
            where: { id },
            include: {
                user: {
                    select: { id: true, email: true, username: true, firstName: true, lastName: true },
                },
                plan: true,
            },
        });
    }
    async findSubscriptionByUserId(userId) {
        return database_1.prisma.subscription.findUnique({
            where: { userId },
            include: { plan: true },
        });
    }
    async assignOrUpdateSubscription(userId, planId, durationDays, paymentId) {
        const startDate = new Date();
        const endDate = new Date(startDate.getTime() + durationDays * 24 * 60 * 60 * 1000);
        return database_1.prisma.subscription.upsert({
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
    async updateSubscription(id, data) {
        return database_1.prisma.subscription.update({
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
exports.default = new AdminSubscriptionRepository();
//# sourceMappingURL=admin.subscription.repository.js.map