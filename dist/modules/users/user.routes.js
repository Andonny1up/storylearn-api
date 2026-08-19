"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = __importDefault(require("./user.controller"));
const authGuard_1 = require("../../shared/middlewares/authGuard");
const router = (0, express_1.Router)();
// Todas las rutas de usuarios requieren estar autenticadas
router.use(authGuard_1.authGuard);
router.get('/me', user_controller_1.default.getMe);
router.put('/profile', user_controller_1.default.updateProfile);
router.post('/change-password', user_controller_1.default.changePassword);
exports.default = router;
//# sourceMappingURL=user.routes.js.map