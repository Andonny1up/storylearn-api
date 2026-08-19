"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const subscription_repository_1 = __importDefault(require("./subscription.repository"));
const AppError_1 = __importDefault(require("../../shared/errors/AppError"));
class SubscriptionService {
    async getPlans() {
        return subscription_repository_1.default.findAllPlans();
    }
    formatSubscription(sub) {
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
    async getMySubscription(userId) {
        const sub = await subscription_repository_1.default.findSubscriptionByUserId(userId);
        if (!sub)
            throw new AppError_1.default(404, 'El usuario no tiene una suscripción activa');
        return this.formatSubscription(sub);
    }
    async createSubscription(userId, planId, paymentId) {
        const plan = await subscription_repository_1.default.findPlanById(planId);
        if (!plan)
            throw new AppError_1.default(404, 'Plan no encontrado');
        const sub = await subscription_repository_1.default.createOrUpdateSubscription(userId, planId, plan.durationDays, paymentId);
        return this.formatSubscription(sub);
    }
    async renew(userId) {
        const sub = await subscription_repository_1.default.findSubscriptionByUserId(userId);
        if (!sub)
            throw new AppError_1.default(404, 'El usuario no tiene suscripción');
        if (!sub.autoRenew)
            throw new AppError_1.default(400, 'La renovación automática está deshabilitada');
        if (!sub.planId)
            throw new AppError_1.default(400, 'La suscripción no tiene un plan asignado');
        const plan = await subscription_repository_1.default.findPlanById(sub.planId);
        if (!plan)
            throw new AppError_1.default(404, 'Plan de la suscripción no encontrado');
        const renewedSub = await subscription_repository_1.default.renewSubscription(userId, plan.durationDays);
        return this.formatSubscription(renewedSub);
    }
    async cancel(userId) {
        const sub = await subscription_repository_1.default.findSubscriptionByUserId(userId);
        if (!sub)
            throw new AppError_1.default(404, 'El usuario no tiene suscripción');
        const cancelledSub = await subscription_repository_1.default.cancelSubscription(userId);
        return this.formatSubscription(cancelledSub);
    }
}
exports.default = new SubscriptionService();
//# sourceMappingURL=subscription.service.js.map