import userRepository from '../users/user.repository';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import envs from '../../config/env';
import AppError from '../../shared/errors/AppError';
import { User, Prisma } from '@prisma/client';

/** Enriquece la suscripción para el frontend (snake_case + days_remaining + plan_name) */
function enrichSubscription(subscription: any | null | undefined) {
    if (!subscription) return null;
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
    private async verifyPassword(passwordPlain: string, hashedPassword: string): Promise<boolean> {
        // Compatibilidad con contraseñas heredadas de Django (pbkdf2_sha256)
        if (hashedPassword.startsWith('pbkdf2_sha256$')) {
            const parts = hashedPassword.split('$');
            if (parts.length !== 4) return false;

            const [, iterationsStr, salt, expectedHash] = parts;
            if (!iterationsStr || !salt || !expectedHash) return false;

            const iterations = parseInt(iterationsStr, 10);
            const keyLength = 32; // 32 bytes (256 bits) de Django
            const derivedKey = crypto.pbkdf2Sync(passwordPlain, salt, iterations, keyLength, 'sha256');
            const computedHash = derivedKey.toString('base64');

            return computedHash === expectedHash;
        }

        // Contraseñas creadas con bcrypt en Node.js
        return bcrypt.compare(passwordPlain, hashedPassword);
    }

    async register(data: Prisma.UserCreateInput): Promise<Omit<User, 'password'>> {
        const existingEmail = await userRepository.findByEmail(data.email);
        if (existingEmail) {
            throw new AppError(400, 'El correo ya está registrado');
        }

        const hashedPassword = await bcrypt.hash(data.password, 10);
        
        const newUser = await userRepository.create({
            ...data,
            password: hashedPassword,
        });

        const { password, ...userWithoutPassword } = newUser;
        return userWithoutPassword;
    }

    async login(identifier: string, passwordPlain: string): Promise<{ token: string; access: string; user: Omit<User, 'password'> }> {
        const user = await userRepository.findByEmailOrUsername(identifier);
        if (!user) {
            throw new AppError(401, 'Credenciales incorrectas');
        }

        const isValidPassword = await this.verifyPassword(passwordPlain, user.password);
        if (!isValidPassword) {
            throw new AppError(401, 'Credenciales incorrectas');
        }

        // Migración transparente: si la contraseña era de Django, la convertimos a bcrypt
        if (user.password.startsWith('pbkdf2_sha256$')) {
            const newBcryptHash = await bcrypt.hash(passwordPlain, 10);
            await userRepository.update(user.id, { password: newBcryptHash });
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email },
            envs.JWT_SECRET as string,
            { expiresIn: envs.JWT_EXPIRES_IN as any }
        );

        const { password, ...userWithoutPassword } = user as any;
        const enrichedUser = {
            ...userWithoutPassword,
            subscription: enrichSubscription((userWithoutPassword as any).subscription),
        };
        return { token, access: token, user: enrichedUser };
    }
}

export default new AuthService();
