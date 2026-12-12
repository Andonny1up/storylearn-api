import subscriptionRepository from './subscription.repository';
import gumroadWebhookService from '../webhooks/gumroad.service';
import envs from '../../config/env';
import AppError from '../../shared/errors/AppError';
import { buildGumroadCheckoutUrl, buildGumroadManageUrl, evaluateProAccess } from '../../shared/utils/proAccess';
import { Plan, Subscription } from '@prisma/client';

class SubscriptionService {
    private resolvePlanBaseCheckoutUrl(plan: Plan): string | null {
        if (plan.checkoutUrl && plan.checkoutUrl.trim()) {
            return plan.checkoutUrl.trim();
        }
        if (plan.billingInterval === 'monthly' || plan.name === 'pro_monthly') {
            return envs.GUMROAD_CHECKOUT_URL_MONTHLY || null;
        }
        if (plan.billingInterval === 'yearly' || plan.name === 'pro_yearly') {
            return envs.GUMROAD_CHECKOUT_URL_YEARLY || null;
        }
        return null;
    }

    private formatSubscription(sub: Subscription & { plan?: Plan | null }) {
        let daysRemaining: number | null = null;
        if (sub.endDate) {
            const diffMs = new Date(sub.endDate).getTime() - Date.now();
            daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
        }

        const manageUrl =
            sub.provider === 'gumroad'
                ? buildGumroadManageUrl(sub.providerSubscriptionId, sub.manageUrl, envs.GUMROAD_MANAGE_FALLBACK_URL)
                : sub.manageUrl || null;

        return {
            ...sub,
            is_active: sub.isActive,
            auto_renew: sub.autoRenew,
            start_date: sub.startDate,
            end_date: sub.endDate,
            cancelled_at: sub.cancelledAt,
            payment_id: sub.paymentId,
            manageUrl,
            manage_url: manageUrl,
            daysRemaining,
            days_remaining: daysRemaining,
            plan_name: sub.plan?.name ?? null,
            planName: sub.plan?.name ?? null,
            displayName: sub.plan?.displayName ?? sub.plan?.name ?? null,
        };
    }

    async getPlans(user?: { id: number; email: string } | null) {
        const plans = await subscriptionRepository.findPublicPlans();
        return plans.map((plan) => {
            const baseUrl = this.resolvePlanBaseCheckoutUrl(plan);
            return {
                ...plan,
                price: Number(plan.price),
                checkoutUrl: buildGumroadCheckoutUrl(baseUrl, user),
                isCheckoutConfigured: Boolean(baseUrl),
            };
        });
    }

    async getMySubscriptionStatus(userId: number) {
        let user = await subscriptionRepository.findUserForSubscription(userId);
        if (!user) throw new AppError(404, 'Usuario no encontrado');

        // Reconciliación en vivo con Gumroad API para reflejar cancelaciones/reactivaciones al instante
        if (user.subscription?.provider === 'gumroad' && user.subscription.providerSubscriptionId) {
            const changed = await gumroadWebhookService.syncSubscriberFromApi(
                user.id,
                user.subscription.providerSubscriptionId
            );
            if (changed) {
                const refreshed = await subscriptionRepository.findUserForSubscription(userId);
                if (refreshed) user = refreshed;
            }
        }

        const proAccess = evaluateProAccess(user, user.subscription);
        const plans = await this.getPlans({ id: user.id, email: user.email });

        const monthlyPlan = plans.find((p) => p.name === 'pro_monthly' || p.billingInterval === 'monthly') || null;
        const yearlyPlan = plans.find((p) => p.name === 'pro_yearly' || p.billingInterval === 'yearly') || null;

        const formattedSub = user.subscription ? this.formatSubscription(user.subscription) : null;
        const manageUrl =
            formattedSub?.manageUrl ||
            (user.subscription?.provider === 'gumroad' ? envs.GUMROAD_MANAGE_FALLBACK_URL : null);

        return {
            isPro: proAccess.isPro,
            proAccess,
            subscription: formattedSub,
            manageUrl,
            plans,
            checkoutLinks: {
                monthly: monthlyPlan?.checkoutUrl || buildGumroadCheckoutUrl(envs.GUMROAD_CHECKOUT_URL_MONTHLY, { id: user.id, email: user.email }),
                yearly: yearlyPlan?.checkoutUrl || buildGumroadCheckoutUrl(envs.GUMROAD_CHECKOUT_URL_YEARLY, { id: user.id, email: user.email }),
            },
        };
    }

    async getManageOrCancelInfo(userId: number) {
        const user = await subscriptionRepository.findUserForSubscription(userId);
        if (!user) throw new AppError(404, 'Usuario no encontrado');

        if (user.isStaff || user.isSuperuser) {
            return {
                action: 'none',
                manageUrl: null,
                message: 'Tu cuenta tiene acceso Staff / Fundador gratuito sin cobros recurrentes.',
            };
        }

        const sub = user.subscription;
        if (!sub || !sub.isActive) {
            throw new AppError(404, 'No tienes una suscripción activa para cancelar.');
        }

        if (sub.provider === 'gumroad') {
            const manageUrl = buildGumroadManageUrl(
                sub.providerSubscriptionId,
                sub.manageUrl,
                envs.GUMROAD_MANAGE_FALLBACK_URL
            );
            return {
                action: 'redirect_gumroad',
                manageUrl,
                message:
                    'Para evitar cobros futuros de forma segura, gestiona o cancela tu renovación directamente en Gumroad. Conservarás tu acceso Pro hasta el final de tu periodo pagado.',
            };
        }

        return {
            action: 'manual_support',
            manageUrl: null,
            message:
                'Tu acceso actual es una suscripción de cortesía gestionada manualmente (sin cobro automático).',
        };
    }
}

export default new SubscriptionService();
