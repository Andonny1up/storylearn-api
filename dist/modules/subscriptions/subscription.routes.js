"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const subscription_controller_1 = __importDefault(require("./subscription.controller"));
const authGuard_1 = require("../../shared/middlewares/authGuard");
const router = (0, express_1.Router)();
// Rutas públicas
router.get('/plans', subscription_controller_1.default.listPlans);
// Rutas privadas (requieren autenticación)
router.use(authGuard_1.authGuard);
router.get('/my-subscription', subscription_controller_1.default.getMySubscription);
router.post('/create-subscription', subscription_controller_1.default.createSubscription);
router.post('/renew', subscription_controller_1.default.renew);
router.post('/cancel', subscription_controller_1.default.cancel);
exports.default = router;
//# sourceMappingURL=subscription.routes.js.map