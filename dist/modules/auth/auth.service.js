"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_repository_1 = __importDefault(require("../users/user.repository"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const crypto_1 = __importDefault(require("crypto"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = __importDefault(require("../../config/env"));
const AppError_1 = __importDefault(require("../../shared/errors/AppError"));
/** Enriquece la suscripción para el frontend (snake_case + days_remaining + plan_name) */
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
        is_active: subscription.isActive,
        auto_renew: subscription.autoRenew,
        start_date: subscription.startDate,
        end_date: subscription.endDate,
        payment_id: subscription.paymentId,
        daysRemaining,
        days_remaining: daysRemaining,
        plan_name: subscription.plan?.name ?? null,
        planName: subscription.plan?.name ?? null,
    };
}
class AuthService {
    async verifyPassword(passwordPlain, hashedPassword) {
        // Compatibilidad con contraseñas heredadas de Django (pbkdf2_sha256)
        if (hashedPassword.startsWith('pbkdf2_sha256$')) {
            const parts = hashedPassword.split('$');
            if (parts.length !== 4)
                return false;
            const [, iterationsStr, salt, expectedHash] = parts;
            if (!iterationsStr || !salt || !expectedHash)
                return false;
            const iterations = parseInt(iterationsStr, 10);
            const keyLength = 32; // 32 bytes (256 bits) de Django
            const derivedKey = crypto_1.default.pbkdf2Sync(passwordPlain, salt, iterations, keyLength, 'sha256');
            const computedHash = derivedKey.toString('base64');
            return computedHash === expectedHash;
        }
        // Contraseñas creadas con bcrypt en Node.js
        return bcryptjs_1.default.compare(passwordPlain, hashedPassword);
    }
    async register(data) {
        const existingEmail = await user_repository_1.default.findByEmail(data.email);
        if (existingEmail) {
            throw new AppError_1.default(400, 'El correo ya está registrado');
        }
        const hashedPassword = await bcryptjs_1.default.hash(data.password, 10);
        const newUser = await user_repository_1.default.create({
            ...data,
            password: hashedPassword,
        });
        const { password, ...userWithoutPassword } = newUser;
        return userWithoutPassword;
    }
    async login(identifier, passwordPlain) {
        const user = await user_repository_1.default.findByEmailOrUsername(identifier);
        if (!user) {
            throw new AppError_1.default(401, 'Credenciales incorrectas');
        }
        const isValidPassword = await this.verifyPassword(passwordPlain, user.password);
        if (!isValidPassword) {
            throw new AppError_1.default(401, 'Credenciales incorrectas');
        }
        // Migración transparente: si la contraseña era de Django, la convertimos a bcrypt
        if (user.password.startsWith('pbkdf2_sha256$')) {
            const newBcryptHash = await bcryptjs_1.default.hash(passwordPlain, 10);
            await user_repository_1.default.update(user.id, { password: newBcryptHash });
        }
        const token = jsonwebtoken_1.default.sign({ userId: user.id, email: user.email }, env_1.default.JWT_SECRET, { expiresIn: env_1.default.JWT_EXPIRES_IN });
        const { password, ...userWithoutPassword } = user;
        const enrichedUser = {
            ...userWithoutPassword,
            subscription: enrichSubscription(userWithoutPassword.subscription),
        };
        return { token, access: token, user: enrichedUser };
    }
}
exports.default = new AuthService();
//# sourceMappingURL=auth.service.js.map