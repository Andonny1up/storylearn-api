"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const subscription_service_1 = __importDefault(require("./subscription.service"));
class SubscriptionController {
    async listPlans(req, res, next) {
        try {
            const plans = await subscription_service_1.default.getPlans();
            res.status(200).json({
                status: 'success',
                plans,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getMySubscription(req, res, next) {
        try {
            const userId = req.user.id;
            const subscription = await subscription_service_1.default.getMySubscription(userId);
            res.status(200).json({
                status: 'success',
                subscription,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async createSubscription(req, res, next) {
        try {
            const userId = req.user.id;
            const { plan_id, payment_id } = req.body;
            const subscription = await subscription_service_1.default.createSubscription(userId, Number(plan_id), payment_id);
            res.status(201).json({
                status: 'success',
                subscription,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async renew(req, res, next) {
        try {
            const userId = req.user.id;
            const subscription = await subscription_service_1.default.renew(userId);
            res.status(200).json({
                status: 'success',
                subscription,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async cancel(req, res, next) {
        try {
            const userId = req.user.id;
            await subscription_service_1.default.cancel(userId);
            res.status(200).json({
                status: 'success',
                message: 'Suscripción cancelada exitosamente',
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.default = new SubscriptionController();
//# sourceMappingURL=subscription.controller.js.map