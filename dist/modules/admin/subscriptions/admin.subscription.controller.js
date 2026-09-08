"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const admin_subscription_service_1 = __importDefault(require("./admin.subscription.service"));
class AdminSubscriptionController {
    // --- PLANES ---
    async listPlans(req, res, next) {
        try {
            const plans = await admin_subscription_service_1.default.listPlans();
            res.status(200).json({ status: 'success', plans });
        }
        catch (error) {
            next(error);
        }
    }
    async getPlan(req, res, next) {
        try {
            const id = Number(req.params.id);
            const plan = await admin_subscription_service_1.default.getPlanById(id);
            res.status(200).json({ status: 'success', plan });
        }
        catch (error) {
            next(error);
        }
    }
    async createPlan(req, res, next) {
        try {
            const plan = await admin_subscription_service_1.default.createPlan(req.body);
            res.status(201).json({ status: 'success', plan });
        }
        catch (error) {
            next(error);
        }
    }
    async updatePlan(req, res, next) {
        try {
            const id = Number(req.params.id);
            const plan = await admin_subscription_service_1.default.updatePlan(id, req.body);
            res.status(200).json({ status: 'success', plan });
        }
        catch (error) {
            next(error);
        }
    }
    async deletePlan(req, res, next) {
        try {
            const id = Number(req.params.id);
            await admin_subscription_service_1.default.deletePlan(id);
            res.status(200).json({ status: 'success', message: 'Plan eliminado exitosamente' });
        }
        catch (error) {
            next(error);
        }
    }
    // --- SUSCRIPCIONES ---
    async listSubscriptions(req, res, next) {
        try {
            const { isActive, planId, userId } = req.query;
            const filters = {};
            if (isActive !== undefined)
                filters.isActive = isActive === 'true';
            if (planId)
                filters.planId = Number(planId);
            if (userId)
                filters.userId = Number(userId);
            const subscriptions = await admin_subscription_service_1.default.listSubscriptions(filters);
            res.status(200).json({ status: 'success', subscriptions });
        }
        catch (error) {
            next(error);
        }
    }
    async assignSubscription(req, res, next) {
        try {
            const subscription = await admin_subscription_service_1.default.assignSubscription(req.body);
            res.status(201).json({ status: 'success', subscription });
        }
        catch (error) {
            next(error);
        }
    }
    async updateSubscription(req, res, next) {
        try {
            const id = Number(req.params.id);
            const subscription = await admin_subscription_service_1.default.updateSubscription(id, req.body);
            res.status(200).json({ status: 'success', subscription });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.default = new AdminSubscriptionController();
//# sourceMappingURL=admin.subscription.controller.js.map