import userRepository from "./user.repository";
import progressService from "../progress/progress.service";
import envs from "../../config/env";
import { buildGumroadManageUrl, evaluateProAccess } from "../../shared/utils/proAccess";
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import AppError from "../../shared/errors/AppError";

/** Enriquece la suscripción con campos extra que el frontend necesita */
function enrichSubscription(subscription: any | null | undefined) {
    if (!subscription) return null;

    let daysRemaining: number | null = null;
    if (subscription.endDate) {
        const diffMs = new Date(subscription.endDate).getTime() - Date.now();
        daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    }

    const manageUrl =
        subscription.provider === "gumroad"
            ? buildGumroadManageUrl(
                  subscription.providerSubscriptionId,
                  subscription.manageUrl,
                  envs.GUMROAD_MANAGE_FALLBACK_URL
              )
            : subscription.manageUrl || null;

    return {
        ...subscription,
        // Alias en snake_case (compat. Django / frontend legado)
        is_active: subscription.isActive,
        auto_renew: subscription.autoRenew,
        start_date: subscription.startDate,
        end_date: subscription.endDate,
        cancelled_at: subscription.cancelledAt ?? null,
        payment_id: subscription.paymentId,
        provider: subscription.provider ?? "manual",
        status: subscription.status ?? (subscription.isActive ? "active" : "expired"),
        manageUrl,
        manage_url: manageUrl,
        // Días restantes (ambas variantes; null = vitalicia)
        daysRemaining,
        days_remaining: daysRemaining,
        // Nombre del plan (ambas variantes)
        plan_name: subscription.plan?.name ?? null,
        planName: subscription.plan?.name ?? null,
        displayName: subscription.plan?.displayName ?? subscription.plan?.name ?? null,
    };
}

class UserService {
    async getUserProfile(id: number) {
        const user = await userRepository.findById(id);
        if (!user) throw new AppError(404, "Usuario no encontrado");

        const englishRank = await progressService.getEnglishRankForUser(id, user.xp);
        const { password, ...userWithoutPassword } = user as any;
        const proAccess = evaluateProAccess(user, (user as any).subscription);

        return {
            ...userWithoutPassword,
            xp: user.xp,
            englishRank,
            isPro: proAccess.isPro,
            proAccess,
            subscription: enrichSubscription(userWithoutPassword.subscription),
        };
    }

    async updateProfile(id: number, data: Prisma.UserUpdateInput) {
        // Verificar que existe antes de actualizar
        const existing = await userRepository.findById(id);
        if (!existing) throw new AppError(404, "Usuario no encontrado");

        const updatedUser = await userRepository.update(id, data);
        const { password, ...userWithoutPassword } = updatedUser as any;
        const proAccess = evaluateProAccess(updatedUser, (updatedUser as any).subscription);
        return {
            ...userWithoutPassword,
            isPro: proAccess.isPro,
            proAccess,
            subscription: enrichSubscription((updatedUser as any).subscription),
        };
    }

    async changePassword(id: number, oldPasswordPlain: string, newPasswordPlain: string): Promise<void> {
        const user = await userRepository.findById(id);
        if (!user) throw new AppError(404, "Usuario no encontrado");

        const isValidPassword = await bcrypt.compare(oldPasswordPlain, user.password);
        if (!isValidPassword) {
            throw new AppError(400, "Contraseña actual incorrecta");
        }

        const hashedPassword = await bcrypt.hash(newPasswordPlain, 10);
        await userRepository.update(id, { password: hashedPassword });
    }
}

export default new UserService();