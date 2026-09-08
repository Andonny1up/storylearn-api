"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_repository_1 = __importDefault(require("./user.repository"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const AppError_1 = __importDefault(require("../../shared/errors/AppError"));
/** Enriquece la suscripción con campos extra que el frontend necesita */
function enrichSubscription(subscription) {
    if (!subscription)
        return null;
    let daysRemaining = 0;
    if (subscription.endDate) {
        const diffMs = new Date(subscription.endDate).getTime() - Date.now();
        daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    }
    return {
        ...subscription,
        // Alias en snake_case (compat. Django / frontend legado)
        is_active: subscription.isActive,
        auto_renew: subscription.autoRenew,
        start_date: subscription.startDate,
        end_date: subscription.endDate,
        payment_id: subscription.paymentId,
        // Días restantes (ambas variantes)
        daysRemaining,
        days_remaining: daysRemaining,
        // Nombre del plan (ambas variantes)
        plan_name: subscription.plan?.name ?? null,
        planName: subscription.plan?.name ?? null,
    };
}
class UserService {
    async getUserProfile(id) {
        const user = await user_repository_1.default.findById(id);
        if (!user)
            throw new AppError_1.default(404, "Usuario no encontrado");
        const { password, ...userWithoutPassword } = user;
        return {
            ...userWithoutPassword,
            subscription: enrichSubscription(userWithoutPassword.subscription),
        };
    }
    async updateProfile(id, data) {
        // Verificar que existe antes de actualizar
        const existing = await user_repository_1.default.findById(id);
        if (!existing)
            throw new AppError_1.default(404, "Usuario no encontrado");
        const updatedUser = await user_repository_1.default.update(id, data);
        const { password, ...userWithoutPassword } = updatedUser;
        return {
            ...userWithoutPassword,
            subscription: enrichSubscription(updatedUser.subscription),
        };
    }
    async changePassword(id, oldPasswordPlain, newPasswordPlain) {
        const user = await user_repository_1.default.findById(id);
        if (!user)
            throw new AppError_1.default(404, "Usuario no encontrado");
        const isValidPassword = await bcryptjs_1.default.compare(oldPasswordPlain, user.password);
        if (!isValidPassword) {
            throw new AppError_1.default(400, "Contraseña actual incorrecta");
        }
        const hashedPassword = await bcryptjs_1.default.hash(newPasswordPlain, 10);
        await user_repository_1.default.update(id, { password: hashedPassword });
    }
}
exports.default = new UserService();
//# sourceMappingURL=user.service.js.map