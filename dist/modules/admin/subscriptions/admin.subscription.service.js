"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const admin_subscription_repository_1 = __importDefault(require("./admin.subscription.repository"));
const AppError_1 = __importDefault(require("../../../shared/errors/AppError"));
const database_1 = require("../../../config/database");
class AdminSubscriptionService {
    // --- PLANES ---
    async listPlans() {
        return admin_subscription_repository_1.default.findAllPlans();
    }
    async getPlanById(id) {
        const plan = await admin_subscription_repository_1.default.findPlanById(id);
        if (!plan)
            throw new AppError_1.default(404, 'Plan no encontrado');
        return plan;
    }
    async createPlan(data) {
        if (!data.name || !data.name.trim())
            throw new AppError_1.default(400, 'El nombre del plan es obligatorio');
        if (data.price === undefined || data.price < 0)
            throw new AppError_1.default(400, 'El precio debe ser un número mayor o igual a 0');
        if (!data.durationDays || data.durationDays <= 0)
            throw new AppError_1.default(400, 'La duración en días debe ser mayor a 0');
        const existing = await admin_subscription_repository_1.default.findPlanByName(data.name.trim().toLowerCase());
        if (existing)
            throw new AppError_1.default(400, `Ya existe un plan con el nombre "${data.name}"`);
        return admin_subscription_repository_1.default.createPlan({
            name: data.name.trim().toLowerCase(),
            price: data.price,
            durationDays: Number(data.durationDays),
            hasUnlimitedStories: Boolean(data.hasUnlimitedStories),
            hasAiConversation: Boolean(data.hasAiConversation),
            maxStoriesPerMonth: data.maxStoriesPerMonth ? Number(data.maxStoriesPerMonth) : null,
            description: data.description?.trim() || null,
        });
    }
    async updatePlan(id, data) {
        const plan = await admin_subscription_repository_1.default.findPlanById(id);
        if (!plan)
            throw new AppError_1.default(404, 'Plan no encontrado');
        const updatePayload = {};
        if (data.name !== undefined) {
            const cleanName = data.name.trim().toLowerCase();
            if (!cleanName)
                throw new AppError_1.default(400, 'El nombre no puede estar vacío');
            const existing = await admin_subscription_repository_1.default.findPlanByName(cleanName);
            if (existing && existing.id !== id) {
                throw new AppError_1.default(400, `Ya existe un plan con el nombre "${cleanName}"`);
            }
            updatePayload.name = cleanName;
        }
        if (data.price !== undefined)
            updatePayload.price = Number(data.price);
        if (data.durationDays !== undefined)
            updatePayload.durationDays = Number(data.durationDays);
        if (data.hasUnlimitedStories !== undefined)
            updatePayload.hasUnlimitedStories = Boolean(data.hasUnlimitedStories);
        if (data.hasAiConversation !== undefined)
            updatePayload.hasAiConversation = Boolean(data.hasAiConversation);
        if (data.maxStoriesPerMonth !== undefined)
            updatePayload.maxStoriesPerMonth = data.maxStoriesPerMonth ? Number(data.maxStoriesPerMonth) : null;
        if (data.description !== undefined)
            updatePayload.description = data.description?.trim() || null;
        return admin_subscription_repository_1.default.updatePlan(id, updatePayload);
    }
    async deletePlan(id) {
        const plan = await admin_subscription_repository_1.default.findPlanById(id);
        if (!plan)
            throw new AppError_1.default(404, 'Plan no encontrado');
        return admin_subscription_repository_1.default.deletePlan(id);
    }
    // --- SUSCRIPCIONES ---
    async listSubscriptions(filters) {
        const subscriptions = await admin_subscription_repository_1.default.findAllSubscriptions(filters);
        return subscriptions.map((sub) => {
            let daysRemaining = 0;
            if (sub.endDate) {
                const diffMs = new Date(sub.endDate).getTime() - Date.now();
                daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
            }
            return {
                ...sub,
                daysRemaining,
                days_remaining: daysRemaining,
            };
        });
    }
    async assignSubscription(data) {
        const user = await database_1.prisma.user.findUnique({ where: { id: Number(data.userId) } });
        if (!user)
            throw new AppError_1.default(404, 'Usuario no encontrado');
        const plan = await admin_subscription_repository_1.default.findPlanById(Number(data.planId));
        if (!plan)
            throw new AppError_1.default(404, 'Plan no encontrado');
        const days = data.durationDays ? Number(data.durationDays) : plan.durationDays;
        const sub = await admin_subscription_repository_1.default.assignOrUpdateSubscription(user.id, plan.id, days, data.paymentId);
        let daysRemaining = 0;
        if (sub.endDate) {
            const diffMs = new Date(sub.endDate).getTime() - Date.now();
            daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
        }
        return {
            ...sub,
            daysRemaining,
            days_remaining: daysRemaining,
        };
    }
    async updateSubscription(id, data) {
        const sub = await admin_subscription_repository_1.default.findSubscriptionById(id);
        if (!sub)
            throw new AppError_1.default(404, 'Suscripción no encontrada');
        const updatePayload = {};
        if (data.planId !== undefined) {
            const plan = await admin_subscription_repository_1.default.findPlanById(Number(data.planId));
            if (!plan)
                throw new AppError_1.default(404, 'Plan no encontrado');
            updatePayload.plan = { connect: { id: plan.id } };
        }
        if (data.endDate !== undefined)
            updatePayload.endDate = new Date(data.endDate);
        if (data.isActive !== undefined)
            updatePayload.isActive = Boolean(data.isActive);
        if (data.autoRenew !== undefined)
            updatePayload.autoRenew = Boolean(data.autoRenew);
        if (data.paymentId !== undefined)
            updatePayload.paymentId = data.paymentId ? data.paymentId.trim() : null;
        const updated = await admin_subscription_repository_1.default.updateSubscription(id, updatePayload);
        let daysRemaining = 0;
        if (updated.endDate) {
            const diffMs = new Date(updated.endDate).getTime() - Date.now();
            daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
        }
        return {
            ...updated,
            daysRemaining,
            days_remaining: daysRemaining,
        };
    }
}
exports.default = new AdminSubscriptionService();
//# sourceMappingURL=admin.subscription.service.js.map