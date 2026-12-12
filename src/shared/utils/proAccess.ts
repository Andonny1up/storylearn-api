import { Plan, Subscription } from '@prisma/client';

export type SubscriptionWithPlan = Subscription & { plan?: Plan | null };

export interface ProAccessUserLike {
    id: number;
    isStaff?: boolean;
    isSuperuser?: boolean;
}

export interface ProAccessStatus {
    isPro: boolean;
    reason: 'staff' | 'subscription' | 'none';
    daysRemaining: number | null;
    isLifetime: boolean;
    isCancelledPendingEnd: boolean;
    planName: string;
    displayName: string;
    provider: 'staff' | 'manual' | 'gumroad' | null;
}

/**
 * Fuente única de verdad para determinar si un usuario tiene acceso Pro.
 * - Staff / Superuser: acceso Pro automático y vitalicio sin pagar.
 * - Suscriptor activo: isActive=true, no vencida (o endDate=null vitalicia) y plan con hasUnlimitedStories=true.
 */
export function evaluateProAccess(
    user: ProAccessUserLike | null | undefined,
    subscription: SubscriptionWithPlan | null | undefined
): ProAccessStatus {
    if (!user) {
        return {
            isPro: false,
            reason: 'none',
            daysRemaining: 0,
            isLifetime: false,
            isCancelledPendingEnd: false,
            planName: 'free',
            displayName: 'Plan Gratuito',
            provider: null,
        };
    }

    // 1. Dueño / Staff / Superuser -> siempre Pro sin costo
    if (user.isStaff || user.isSuperuser) {
        return {
            isPro: true,
            reason: 'staff',
            daysRemaining: null,
            isLifetime: true,
            isCancelledPendingEnd: false,
            planName: 'staff',
            displayName: 'Acceso Staff / Fundador',
            provider: 'staff',
        };
    }

    // 2. Suscripción activa y vigente en plan de pago / cortesía
    if (subscription && subscription.isActive) {
        const now = Date.now();
        const endTime = subscription.endDate ? new Date(subscription.endDate).getTime() : null;
        const notExpired = endTime === null || endTime > now;
        const planGrantsPro = subscription.plan ? Boolean(subscription.plan.hasUnlimitedStories) : false;

        if (notExpired && planGrantsPro) {
            const isLifetime = endTime === null;
            const daysRemaining =
                endTime !== null ? Math.max(0, Math.ceil((endTime - now) / (1000 * 60 * 60 * 24))) : null;
            const provider = subscription.provider === 'gumroad' ? 'gumroad' : 'manual';
            const isCancelledPendingEnd =
                provider === 'gumroad' && (subscription.status === 'cancelled' || !subscription.autoRenew);

            return {
                isPro: true,
                reason: 'subscription',
                daysRemaining,
                isLifetime,
                isCancelledPendingEnd,
                planName: subscription.plan?.name || 'pro',
                displayName: subscription.plan?.displayName || subscription.plan?.name || 'SimpleEnglish Pro',
                provider,
            };
        }
    }

    return {
        isPro: false,
        reason: 'none',
        daysRemaining: 0,
        isLifetime: false,
        isCancelledPendingEnd: false,
        planName: 'free',
        displayName: 'Plan Gratuito',
        provider: null,
    };
}

/**
 * Construye una URL de checkout de Gumroad inyectando user_id y email
 * para que el webhook identifique al usuario exacto incluso si paga con otro correo.
 */
export function buildGumroadCheckoutUrl(
    baseUrl: string | null | undefined,
    user?: { id: number; email: string } | null
): string | null {
    if (!baseUrl || !baseUrl.trim()) return null;
    try {
        const url = new URL(baseUrl.trim());
        url.searchParams.set('wanted', 'true');
        if (user) {
            url.searchParams.set('user_id', String(user.id));
            url.searchParams.set('email', user.email);
        }
        return url.toString();
    } catch {
        return baseUrl.trim();
    }
}

/**
 * Construye la URL directa de gestión/cancelación de una membresía en Gumroad.
 * Usa /subscriptions/<subscription_id>/manage (que soporta Magic Link automático
 * incluso para compradores invitados sin cuenta de Gumroad).
 */
export function buildGumroadManageUrl(
    providerSubscriptionId: string | null | undefined,
    storedManageUrl: string | null | undefined,
    fallbackUrl: string
): string {
    if (providerSubscriptionId && providerSubscriptionId.trim()) {
        return `https://gumroad.com/subscriptions/${providerSubscriptionId.trim()}/manage`;
    }
    if (storedManageUrl && storedManageUrl.startsWith('https://')) {
        return storedManageUrl;
    }
    return fallbackUrl;
}
