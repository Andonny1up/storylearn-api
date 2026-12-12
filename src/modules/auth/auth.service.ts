import userRepository from '../users/user.repository';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import envs from '../../config/env';
import AppError from '../../shared/errors/AppError';
import emailService from '../../shared/services/email.service';
import { buildGumroadManageUrl, evaluateProAccess } from '../../shared/utils/proAccess';
import { User, Prisma } from '@prisma/client';

const googleClient = new OAuth2Client(envs.GOOGLE_CLIENT_ID);

/** Enriquece la suscripción para el frontend (snake_case + days_remaining + plan_name) */
function enrichSubscription(subscription: any | null | undefined) {
    if (!subscription) return null;
    let daysRemaining: number | null = null;
    if (subscription.endDate) {
        const diffMs = new Date(subscription.endDate).getTime() - Date.now();
        daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    }
    const manageUrl =
        subscription.provider === 'gumroad'
            ? buildGumroadManageUrl(
                  subscription.providerSubscriptionId,
                  subscription.manageUrl,
                  envs.GUMROAD_MANAGE_FALLBACK_URL
              )
            : subscription.manageUrl || null;

    return {
        ...subscription,
        is_active: subscription.isActive,
        auto_renew: subscription.autoRenew,
        start_date: subscription.startDate,
        end_date: subscription.endDate,
        cancelled_at: subscription.cancelledAt ?? null,
        payment_id: subscription.paymentId,
        provider: subscription.provider ?? 'manual',
        status: subscription.status ?? (subscription.isActive ? 'active' : 'expired'),
        manageUrl,
        manage_url: manageUrl,
        daysRemaining,
        days_remaining: daysRemaining,
        plan_name: subscription.plan?.name ?? null,
        planName: subscription.plan?.name ?? null,
        displayName: subscription.plan?.displayName ?? subscription.plan?.name ?? null,
    };
}

/** Limpia campos sensibles del usuario antes de enviarlo al cliente */
function sanitizeUser(user: any) {
    const {
        password,
        verificationToken,
        verificationExpires,
        resetPasswordToken,
        resetPasswordExpires,
        ...safeUser
    } = user;

    const proAccess = evaluateProAccess(safeUser, safeUser.subscription);

    return {
        ...safeUser,
        email_verified: safeUser.emailVerified,
        isPro: proAccess.isPro,
        proAccess,
        subscription: enrichSubscription(safeUser.subscription),
    };
}

class AuthService {
    private signToken(user: { id: number; email: string }): string {
        return jwt.sign(
            { userId: user.id, email: user.email },
            envs.JWT_SECRET as string,
            { expiresIn: envs.JWT_EXPIRES_IN as any }
        );
    }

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

    async register(data: Prisma.UserCreateInput) {
        const existingEmail = await userRepository.findByEmail(data.email);
        if (existingEmail) {
            // Si nunca verificó su correo y su token ya expiró (24h), liberamos el correo eliminando el registro pendiente
            const isExpiredUnverified =
                !existingEmail.emailVerified &&
                existingEmail.verificationExpires &&
                new Date(existingEmail.verificationExpires) < new Date();

            if (isExpiredUnverified) {
                await userRepository.delete(existingEmail.id);
            } else if (!existingEmail.emailVerified) {
                throw new AppError(
                    400,
                    'Este correo ya está registrado pero aún no ha sido verificado. Revisa tu bandeja de entrada o solicita reenviar el enlace.'
                );
            } else {
                throw new AppError(400, 'El correo ya está registrado');
            }
        }

        const existingUsername = await userRepository.findByEmailOrUsername(data.username);
        if (existingUsername) {
            const isExpiredUnverified =
                !existingUsername.emailVerified &&
                existingUsername.verificationExpires &&
                new Date(existingUsername.verificationExpires) < new Date();

            if (isExpiredUnverified) {
                await userRepository.delete(existingUsername.id);
            } else {
                throw new AppError(400, 'El nombre de usuario ya está en uso');
            }
        }

        const hashedPassword = await bcrypt.hash(data.password, 10);
        const verificationToken = crypto.randomBytes(32).toString('hex');
        const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 horas

        const newUser = await userRepository.create({
            ...data,
            password: hashedPassword,
            emailVerified: false,
            verificationToken,
            verificationExpires,
        });

        // Enviar correo de verificación (Resend con fallback a Hostinger SMTP)
        await emailService.sendVerificationEmail(
            newUser.email,
            newUser.firstName || newUser.username,
            verificationToken
        );

        return sanitizeUser(newUser);
    }

    async login(identifier: string, passwordPlain: string) {
        const user = await userRepository.findByEmailOrUsername(identifier);
        if (!user) {
            throw new AppError(401, 'Credenciales incorrectas');
        }

        const isValidPassword = await this.verifyPassword(passwordPlain, user.password);
        if (!isValidPassword) {
            throw new AppError(401, 'Credenciales incorrectas');
        }

        // Bloquear acceso a cuentas no verificadas (excepto administradores internos)
        if (!user.emailVerified && !user.isStaff && !user.isSuperuser) {
            throw new AppError(
                403,
                'Debes verificar tu correo electrónico antes de iniciar sesión. Revisa tu bandeja de entrada o solicita un nuevo enlace.'
            );
        }

        if (!user.isActive) {
            throw new AppError(403, 'Esta cuenta de usuario está desactivada');
        }

        // Migración transparente: si la contraseña era de Django, la convertimos a bcrypt
        if (user.password.startsWith('pbkdf2_sha256$')) {
            const newBcryptHash = await bcrypt.hash(passwordPlain, 10);
            await userRepository.update(user.id, { password: newBcryptHash });
        }

        const token = this.signToken(user);
        return { token, access: token, user: sanitizeUser(user) };
    }

    /**
     * Verifica el correo electrónico mediante el token enviado por email
     */
    async verifyEmail(token: string) {
        if (!token) {
            throw new AppError(400, 'Token de verificación requerido');
        }

        const user = await userRepository.findByVerificationToken(token);
        if (!user) {
            throw new AppError(400, 'Token de verificación inválido o ya utilizado');
        }

        if (user.verificationExpires && new Date(user.verificationExpires) < new Date()) {
            throw new AppError(400, 'El token de verificación ha expirado. Solicita uno nuevo.');
        }

        const updatedUser = await userRepository.update(user.id, {
            emailVerified: true,
            verificationToken: null,
            verificationExpires: null,
        });

        const jwtToken = this.signToken(updatedUser);
        return {
            token: jwtToken,
            access: jwtToken,
            user: sanitizeUser({ ...user, ...updatedUser }),
        };
    }

    /**
     * Reenvía el correo de verificación si el usuario aún no ha verificado su cuenta
     */
    async resendVerification(email: string) {
        if (!email) {
            throw new AppError(400, 'El correo electrónico es requerido');
        }

        const user = await userRepository.findByEmail(email);
        if (!user) {
            // Por seguridad devolvemos éxito genérico para no revelar qué correos existen
            return;
        }

        if (user.emailVerified) {
            throw new AppError(400, 'Este correo ya está verificado');
        }

        const verificationToken = crypto.randomBytes(32).toString('hex');
        const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

        await userRepository.update(user.id, {
            verificationToken,
            verificationExpires,
        });

        await emailService.sendVerificationEmail(
            user.email,
            user.firstName || user.username,
            verificationToken
        );
    }

    /**
     * Solicita recuperación de contraseña enviando un token con expiración de 1 hora
     */
    async forgotPassword(email: string) {
        if (!email) {
            throw new AppError(400, 'El correo electrónico es requerido');
        }

        const user = await userRepository.findByEmail(email);
        if (!user) {
            // Respuesta silenciosa por seguridad
            return;
        }

        const resetPasswordToken = crypto.randomBytes(32).toString('hex');
        const resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

        await userRepository.update(user.id, {
            resetPasswordToken,
            resetPasswordExpires,
        });

        await emailService.sendPasswordResetEmail(
            user.email,
            user.firstName || user.username,
            resetPasswordToken
        );
    }

    /**
     * Restablece la contraseña usando el token recibido por correo
     */
    async resetPassword(token: string, newPasswordPlain: string) {
        if (!token || !newPasswordPlain) {
            throw new AppError(400, 'Token y nueva contraseña requeridos');
        }

        if (newPasswordPlain.length < 6) {
            throw new AppError(400, 'La contraseña debe tener al menos 6 caracteres');
        }

        const user = await userRepository.findByResetPasswordToken(token);
        if (!user) {
            throw new AppError(400, 'El enlace de recuperación es inválido o ha expirado');
        }

        const hashedPassword = await bcrypt.hash(newPasswordPlain, 10);

        await userRepository.update(user.id, {
            password: hashedPassword,
            resetPasswordToken: null,
            resetPasswordExpires: null,
            emailVerified: true, // Si recibió el correo de reset, su email es válido
        });
    }

    /**
     * Inicio de sesión o registro automático con Google OAuth (1 clic)
     * Acepta el `credential` (idToken) emitido por Google Identity Services en el frontend
     */
    async googleLogin(idToken: string) {
        if (!idToken) {
            throw new AppError(400, 'Token de Google requerido');
        }

        if (!envs.GOOGLE_CLIENT_ID) {
            throw new AppError(500, 'GOOGLE_CLIENT_ID no está configurado en el servidor');
        }

        let payload;
        try {
            const ticket = await googleClient.verifyIdToken({
                idToken,
                audience: envs.GOOGLE_CLIENT_ID,
            });
            payload = ticket.getPayload();
        } catch (error) {
            throw new AppError(401, 'Token de Google inválido o expirado');
        }

        if (!payload || !payload.email) {
            throw new AppError(400, 'No se pudo obtener el correo electrónico de la cuenta de Google');
        }

        const googleId = payload.sub;
        const email = payload.email.toLowerCase();
        const firstName = payload.given_name || '';
        const lastName = payload.family_name || '';

        // 1. Buscar si ya existe por googleId o por email
        let user = await userRepository.findByGoogleId(googleId);

        if (!user) {
            user = await userRepository.findByEmail(email);

            if (user) {
                // Si el usuario ya existía con correo/contraseña, vinculamos su googleId y marcamos su correo como verificado
                await userRepository.update(user.id, {
                    googleId,
                    emailVerified: true,
                    verificationToken: null,
                    verificationExpires: null,
                });
                user = await userRepository.findById(user.id);
            } else {
                // 2. Si es un usuario nuevo, generamos un username único a partir de su correo
                const baseUsername = (email.split('@')[0] || 'user').replace(/[^a-zA-Z0-9_]/g, '');
                let username = baseUsername;
                const existingUsername = await userRepository.findByEmailOrUsername(username);
                if (existingUsername) {
                    username = `${baseUsername}_${crypto.randomBytes(3).toString('hex')}`;
                }

                // Contraseña aleatoria segura por si la columna es NOT NULL
                const randomPassword = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);

                const created = await userRepository.create({
                    email,
                    username,
                    password: randomPassword,
                    firstName,
                    lastName,
                    googleId,
                    emailVerified: true,
                    isActive: true,
                });

                user = await userRepository.findById(created.id);
            }
        }

        if (!user || !user.isActive) {
            throw new AppError(403, 'Esta cuenta de usuario está desactivada');
        }

        const token = this.signToken(user);
        return {
            token,
            access: token,
            user: sanitizeUser(user),
        };
    }
}

export default new AuthService();
