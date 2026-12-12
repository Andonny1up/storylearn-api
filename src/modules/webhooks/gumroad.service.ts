import crypto from 'crypto';
import { prisma } from '../../config/database';
import envs from '../../config/env';
import emailService from '../../shared/services/email.service';
import AppError from '../../shared/errors/AppError';
import { Prisma } from '@prisma/client';

export interface GumroadWebhookResult {
    handled: boolean;
    duplicate?: boolean;
    event: string;
    userId?: number;
    reason?: string;
}

class GumroadWebhookService {
    /**
     * Verifica firma HMAC-SHA256 si GUMROAD_WEBHOOK_SECRET está configurado y llega X-Gumroad-Signature.
     * Soporta tanto formato "t=timestamp,v1=hex" como firma hex directa.
     */
    verifySignature(rawBody: string | undefined, signatureHeader: string | undefined): boolean {
        const secret = envs.GUMROAD_WEBHOOK_SECRET.trim();
        if (!secret) return true; // Sin secret configurado: delegamos validación a seller_id/product_id
        if (!signatureHeader || !rawBody) return false;

        try {
            let timestamp: string | null = null;
            let expectedHex = signatureHeader.trim();

            if (signatureHeader.includes('v1=')) {
                const parts = signatureHeader.split(',').map((p) => p.trim());
                for (const part of parts) {
                    if (part.startsWith('t=')) timestamp = part.slice(2);
                    if (part.startsWith('v1=')) expectedHex = part.slice(3);
                }
            }

            const signedPayload = timestamp ? `${timestamp}.${rawBody}` : rawBody;
            const computed = crypto.createHmac('sha256', secret).update(signedPayload, 'utf8').digest('hex');

            const a = Buffer.from(computed, 'hex');
            const b = Buffer.from(expectedHex, 'hex');
            if (a.length !== b.length) return false;
            return crypto.timingSafeEqual(a, b);
        } catch {
            return false;
        }
    }

    /**
     * Extrae nuestro user_id interno únicamente desde url_params o custom_fields.
     * IMPORTANTE: NO leer payload.user_id de nivel superior porque en webhooks de cancelación/suscripción
     * Gumroad envía ahí su propio ID de usuario de 64 bits (ej. "9716892212135"), que desborda INT4 en Postgres.
     */
    private extractUserIdFromPayload(payload: Record<string, any>): number | null {
        const candidates = [
            payload?.url_params?.user_id,
            payload?.['url_params[user_id]'],
            payload?.custom_fields?.user_id,
            payload?.['custom_fields[user_id]'],
        ];

        const MAX_PG_INT4 = 2147483647;
        for (const raw of candidates) {
            if (raw === undefined || raw === null || raw === '') continue;
            const parsed = Number(raw);
            if (Number.isInteger(parsed) && parsed > 0 && parsed <= MAX_PG_INT4) {
                return parsed;
            }
        }
        return null;
    }

    private normalizeEmail(payload: Record<string, any>): string | null {
        const raw =
            payload?.purchase_email ||
            payload?.email ||
            payload?.user_email ||
            payload?.purchaser_email;
        if (typeof raw !== 'string' || !raw.trim()) return null;
        return raw.trim().toLowerCase();
    }

    private detectEventType(payload: Record<string, any>): string {
        const resource = String(payload?.resource_name || '').trim().toLowerCase();
        if (resource) return resource;

        if (payload?.refunded === 'true' || payload?.refunded === true) return 'refund';
        if (payload?.disputed === 'true' || payload?.disputed === true) return 'dispute';
        if (payload?.ended_at) return 'subscription_ended';
        if (payload?.cancelled === 'true' || payload?.cancelled === true || payload?.cancelled_at) {
            return 'cancellation';
        }
        return 'sale';
    }

    private isYearlyRecurrence(payload: Record<string, any>): boolean {
        const recurrence = String(payload?.recurrence || '').trim().toLowerCase();
        if (recurrence === 'yearly' || recurrence === 'annual' || recurrence === 'annually') {
            return true;
        }
        const variantStr = JSON.stringify(payload?.variants || '').toLowerCase();
        const productName = String(payload?.product_name || '').toLowerCase();
        if (variantStr.includes('year') || variantStr.includes('anual') || productName.includes('anual')) {
            return true;
        }
        // Fallback por precio en centavos (>= 2000 centavos = $20 USD -> anual)
        const priceCents = Number(payload?.price || 0);
        if (priceCents >= 2000) return true;
        return false;
    }

    private parseAmountUsd(payload: Record<string, any>): number | null {
        const raw = payload?.price;
        if (raw === undefined || raw === null || raw === '') return null;
        const cents = Number(raw);
        if (!Number.isFinite(cents)) return null;
        return Number((cents / 100).toFixed(2));
    }

    private extractManageUrl(payload: Record<string, any>): string | null {
        const candidates = [
            payload?.manage_subscription_url,
            payload?.subscription_manage_url,
            payload?.url,
        ];
        for (const c of candidates) {
            if (typeof c === 'string' && c.startsWith('https://')) {
                return c;
            }
        }
        const subId = typeof payload?.subscription_id === 'string' ? payload.subscription_id.trim() : '';
        if (subId) {
            return `https://gumroad.com/subscriptions/${subId}/manage`;
        }
        return envs.GUMROAD_MANAGE_FALLBACK_URL || 'https://app.gumroad.com/library';
    }

    private buildEventId(event: string, payload: Record<string, any>): string {
        const saleId = String(payload?.sale_id || '').trim();
        const subId = String(payload?.subscription_id || '').trim();
        const timestamp =
            String(
                payload?.sale_timestamp ||
                    payload?.cancelled_at ||
                    payload?.ended_at ||
                    payload?.restarted_at ||
                    payload?.updated_at ||
                    ''
            ).trim();

        if (event === 'sale' && saleId) return `gumroad:sale:${saleId}`;
        if (event === 'refund' && saleId) return `gumroad:refund:${saleId}`;
        if (subId && timestamp) return `gumroad:${event}:${subId}:${timestamp}`;
        if (subId && saleId) return `gumroad:${event}:${subId}:${saleId}`;
        if (subId) return `gumroad:${event}:${subId}`;
        if (saleId) return `gumroad:${event}:${saleId}`;

        // Último recurso determinístico usando hash del payload
        const digest = crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 16);
        return `gumroad:${event}:${digest}`;
    }

    /**
     * Resuelve el usuario exacto con 3 niveles de prioridad:
     * 1. url_params.user_id (pasado desde el botón de compra en SimpleEnglish)
     * 2. subscription.providerSubscriptionId (para cancelaciones/renovaciones donde Gumroad omite url_params)
     * 3. email (respaldo si compró directo desde el enlace público con el mismo correo)
     */
    private async resolveTargetUser(payload: Record<string, any>) {
        const urlUserId = this.extractUserIdFromPayload(payload);
        if (urlUserId) {
            const userById = await prisma.user.findUnique({ where: { id: urlUserId } });
            if (userById) return userById;
        }

        const subscriptionId = typeof payload?.subscription_id === 'string' ? payload.subscription_id.trim() : '';
        if (subscriptionId) {
            const existingSub = await prisma.subscription.findUnique({
                where: { providerSubscriptionId: subscriptionId },
                include: { user: true },
            });
            if (existingSub?.user) return existingSub.user;
        }

        const email = this.normalizeEmail(payload);
        if (email) {
            const userByEmail = await prisma.user.findUnique({ where: { email } });
            if (userByEmail) return userByEmail;
        }

        return null;
    }

    private async resolvePlan(isYearly: boolean) {
        const targetName = isYearly ? 'pro_yearly' : 'pro_monthly';
        const exact = await prisma.plan.findUnique({ where: { name: targetName } });
        if (exact) return exact;

        // Fallback por billingInterval
        const byInterval = await prisma.plan.findFirst({
            where: { billingInterval: isYearly ? 'yearly' : 'monthly', hasUnlimitedStories: true },
        });
        if (byInterval) return byInterval;

        // Último fallback: cualquier plan ilimitado
        return prisma.plan.findFirst({ where: { hasUnlimitedStories: true } });
    }

    private isUniqueConstraintError(error: unknown): boolean {
        return (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === 'P2002'
        );
    }

    async handlePing(
        payload: Record<string, any>,
        rawBody?: string,
        signatureHeader?: string
    ): Promise<GumroadWebhookResult> {
        // 1. Verificar firma HMAC si está configurada
        if (!this.verifySignature(rawBody, signatureHeader)) {
            throw new AppError(401, 'Firma X-Gumroad-Signature inválida');
        }

        // 2. Validar seller_id si está configurado en .env
        if (envs.GUMROAD_SELLER_ID && payload?.seller_id && String(payload.seller_id) !== envs.GUMROAD_SELLER_ID) {
            throw new AppError(403, 'seller_id de Gumroad no coincide');
        }

        // 3. Ignorar silenciosamente pings de otros productos si GUMROAD_PRODUCT_ID está configurado
        if (envs.GUMROAD_PRODUCT_ID && payload?.product_id && String(payload.product_id) !== envs.GUMROAD_PRODUCT_ID) {
            return { handled: false, event: 'ignored_product', reason: 'product_id_mismatch' };
        }

        const event = this.detectEventType(payload);
        const providerEventId = this.buildEventId(event, payload);

        // 4. Deduplicación (idempotencia ante reintentos de Gumroad)
        const existingEvent = await prisma.subscriptionHistory.findUnique({
            where: { providerEventId },
        });
        if (existingEvent) {
            return { handled: true, duplicate: true, event, userId: existingEvent.userId };
        }

        // 5. Resolver usuario (user_id -> subscription_id -> email)
        const user = await this.resolveTargetUser(payload);
        if (!user) {
            console.warn('[GumroadWebhook] Usuario no encontrado para evento:', {
                event,
                sale_id: payload?.sale_id,
                subscription_id: payload?.subscription_id,
                email: this.normalizeEmail(payload),
                url_params: payload?.url_params,
            });
            return { handled: false, event, reason: 'user_not_found' };
        }

        const saleId = typeof payload?.sale_id === 'string' && payload.sale_id.trim() ? payload.sale_id.trim() : null;
        const subscriptionId =
            typeof payload?.subscription_id === 'string' && payload.subscription_id.trim()
                ? payload.subscription_id.trim()
                : null;
        const providerEmail = this.normalizeEmail(payload);
        const manageUrl = this.extractManageUrl(payload);
        const amountPaid = this.parseAmountUsd(payload);
        const currency = typeof payload?.currency === 'string' ? payload.currency.toUpperCase() : 'USD';
        const isYearly = this.isYearlyRecurrence(payload);
        const rawJson = payload as Prisma.InputJsonValue;

        // 6. Procesar transición de estado según evento
        if (event === 'sale' || event === 'subscription_updated') {
            const plan = await this.resolvePlan(isYearly);
            if (!plan) {
                throw new AppError(500, 'No existe un plan Pro configurado en la base de datos');
            }

            const now = new Date();
            // +1 día de margen de gracia para evitar cortes prematuros por diferencia horaria de renovaciones
            const durationWithGrace = isYearly ? 366 : 31;
            const endDate = new Date(now.getTime() + durationWithGrace * 24 * 60 * 60 * 1000);

            const previousSub = await prisma.subscription.findUnique({ where: { userId: user.id } });
            const isRenewal = Boolean(
                previousSub &&
                    previousSub.provider === 'gumroad' &&
                    subscriptionId &&
                    previousSub.providerSubscriptionId === subscriptionId
            );

            try {
                await prisma.$transaction(async (tx) => {
                    await tx.subscription.upsert({
                        where: { userId: user.id },
                        update: {
                            planId: plan.id,
                            startDate: isRenewal ? previousSub!.startDate : now,
                            endDate,
                            renewedAt: isRenewal ? now : null,
                            cancelledAt: null,
                            isActive: true,
                            autoRenew: true,
                            status: 'active',
                            provider: 'gumroad',
                            paymentId: saleId,
                            providerSubscriptionId: subscriptionId,
                            providerEmail,
                            manageUrl,
                        },
                        create: {
                            userId: user.id,
                            planId: plan.id,
                            startDate: now,
                            endDate,
                            isActive: true,
                            autoRenew: true,
                            status: 'active',
                            provider: 'gumroad',
                            paymentId: saleId,
                            providerSubscriptionId: subscriptionId,
                            providerEmail,
                            manageUrl,
                        },
                    });

                    await tx.subscriptionHistory.create({
                        data: {
                            userId: user.id,
                            planId: plan.id,
                            action: isRenewal ? 'renewed' : 'activated',
                            provider: 'gumroad',
                            providerEventId,
                            startDate: now,
                            endDate,
                            amountPaid,
                            currency,
                            rawPayload: rawJson,
                        },
                    });
                });
            } catch (error) {
                // Si Gumroad envió Ping global + Resource Subscription al mismo milisegundo, el segundo responde 200 duplicado
                if (this.isUniqueConstraintError(error)) {
                    return { handled: true, duplicate: true, event, userId: user.id };
                }
                throw error;
            }

            // Enviar email de bienvenida en segundo plano (sin demorar el 200 OK a Gumroad)
            if (!isRenewal) {
                emailService
                    .sendProWelcomeEmail(
                        user.email,
                        user.firstName || user.username,
                        plan.displayName || 'SimpleEnglish Pro',
                        endDate
                    )
                    .catch((err) => console.warn('[GumroadWebhook] No se pudo enviar email Pro:', err));
            }

            return { handled: true, event, userId: user.id };
        }

        if (event === 'cancellation' || event === 'subscription_cancelled') {
            const existingSub = await prisma.subscription.findUnique({ where: { userId: user.id } });
            const requestedAtRaw = payload?.user_requested_cancellation_at || payload?.cancelled_at;
            const cancelledAt = requestedAtRaw ? new Date(requestedAtRaw) : new Date();
            const futureEndRaw = payload?.cancelled_at ? new Date(payload.cancelled_at) : null;
            const resolvedEndDate =
                futureEndRaw && !Number.isNaN(futureEndRaw.getTime()) && futureEndRaw.getTime() > Date.now()
                    ? futureEndRaw
                    : existingSub?.endDate ?? null;

            try {
                await prisma.$transaction(async (tx) => {
                    if (existingSub) {
                        // IMPORTANTE: mantenemos isActive=true hasta endDate para respetar los días ya pagados
                        await tx.subscription.update({
                            where: { userId: user.id },
                            data: {
                                autoRenew: false,
                                status: 'cancelled',
                                cancelledAt: Number.isNaN(cancelledAt.getTime()) ? new Date() : cancelledAt,
                                ...(resolvedEndDate ? { endDate: resolvedEndDate } : {}),
                            },
                        });
                    }

                    await tx.subscriptionHistory.create({
                        data: {
                            userId: user.id,
                            planId: existingSub?.planId ?? null,
                            action: 'cancelled',
                            provider: 'gumroad',
                            providerEventId,
                            startDate: existingSub?.startDate ?? new Date(),
                            endDate: resolvedEndDate,
                            amountPaid: null,
                            currency,
                            rawPayload: rawJson,
                        },
                    });
                });
            } catch (error) {
                if (this.isUniqueConstraintError(error)) {
                    return { handled: true, duplicate: true, event, userId: user.id };
                }
                throw error;
            }

            return { handled: true, event, userId: user.id };
        }

        if (event === 'subscription_restarted') {
            const existingSub = await prisma.subscription.findUnique({ where: { userId: user.id } });

            try {
                await prisma.$transaction(async (tx) => {
                    if (existingSub) {
                        await tx.subscription.update({
                            where: { userId: user.id },
                            data: {
                                isActive: true,
                                autoRenew: true,
                                status: 'active',
                                cancelledAt: null,
                            },
                        });
                    }

                    await tx.subscriptionHistory.create({
                        data: {
                            userId: user.id,
                            planId: existingSub?.planId ?? null,
                            action: 'restarted',
                            provider: 'gumroad',
                            providerEventId,
                            startDate: existingSub?.startDate ?? new Date(),
                            endDate: existingSub?.endDate ?? null,
                            amountPaid: null,
                            currency,
                            rawPayload: rawJson,
                        },
                    });
                });
            } catch (error) {
                if (this.isUniqueConstraintError(error)) {
                    return { handled: true, duplicate: true, event, userId: user.id };
                }
                throw error;
            }

            return { handled: true, event, userId: user.id };
        }

        if (event === 'subscription_ended' || event === 'refund' || event === 'dispute') {
            const existingSub = await prisma.subscription.findUnique({ where: { userId: user.id } });
            const newStatus = event === 'refund' || event === 'dispute' ? 'refunded' : 'expired';
            const now = new Date();

            try {
                await prisma.$transaction(async (tx) => {
                    if (existingSub) {
                        await tx.subscription.update({
                            where: { userId: user.id },
                            data: {
                                isActive: false,
                                autoRenew: false,
                                status: newStatus,
                                endDate: now,
                            },
                        });
                    }

                    await tx.subscriptionHistory.create({
                        data: {
                            userId: user.id,
                            planId: existingSub?.planId ?? null,
                            action: newStatus,
                            provider: 'gumroad',
                            providerEventId,
                            startDate: existingSub?.startDate ?? now,
                            endDate: now,
                            amountPaid,
                            currency,
                            rawPayload: rawJson,
                        },
                    });
                });
            } catch (error) {
                if (this.isUniqueConstraintError(error)) {
                    return { handled: true, duplicate: true, event, userId: user.id };
                }
                throw error;
            }

            return { handled: true, event, userId: user.id };
        }

        return { handled: false, event, userId: user.id, reason: 'unhandled_event_type' };
    }

    /**
     * Reconcilia en vivo el estado de una suscripción de Gumroad consultando GET /v2/subscribers/:id.
     * Cubre casos donde Gumroad retrasa un webhook o no dispara cancellation en compras de prueba.
     */
    async syncSubscriberFromApi(userId: number, providerSubscriptionId: string): Promise<boolean> {
        const token = envs.GUMROAD_ACCESS_TOKEN.trim();
        if (!token || !providerSubscriptionId.trim()) return false;

        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 3500);
            const url = `https://api.gumroad.com/v2/subscribers/${encodeURIComponent(
                providerSubscriptionId.trim()
            )}?access_token=${encodeURIComponent(token)}`;

            const response = await fetch(url, { signal: controller.signal });
            clearTimeout(timeout);
            if (!response.ok) return false;

            const json = (await response.json()) as { success?: boolean; subscriber?: Record<string, any> };
            const sub = json?.subscriber;
            if (!json?.success || !sub) return false;

            const existing = await prisma.subscription.findUnique({ where: { userId } });
            if (!existing || existing.provider !== 'gumroad') return false;

            const grStatus = String(sub.status || '').toLowerCase();
            const endedAt = sub.ended_at ? new Date(sub.ended_at) : null;
            const requestedCancelAt = sub.user_requested_cancellation_at
                ? new Date(sub.user_requested_cancellation_at)
                : null;
            const cancelledAtDate = sub.cancelled_at ? new Date(sub.cancelled_at) : null;

            const now = Date.now();
            const isEnded =
                Boolean(endedAt && !Number.isNaN(endedAt.getTime()) && endedAt.getTime() <= now) ||
                grStatus === 'cancelled' ||
                grStatus === 'fixed_subscription_period_ended' ||
                grStatus === 'failed_payment';

            const isPendingCancel =
                !isEnded && (grStatus === 'pending_cancellation' || Boolean(requestedCancelAt));

            if (isEnded) {
                if (existing.isActive || existing.status !== 'expired') {
                    await prisma.subscription.update({
                        where: { userId },
                        data: {
                            isActive: false,
                            autoRenew: false,
                            status: 'expired',
                            endDate: endedAt || new Date(),
                        },
                    });
                    return true;
                }
                return false;
            }

            if (isPendingCancel) {
                const resolvedEndDate =
                    cancelledAtDate && !Number.isNaN(cancelledAtDate.getTime()) && cancelledAtDate.getTime() > now
                        ? cancelledAtDate
                        : existing.endDate;

                if (existing.autoRenew || existing.status !== 'cancelled') {
                    await prisma.subscription.update({
                        where: { userId },
                        data: {
                            isActive: true,
                            autoRenew: false,
                            status: 'cancelled',
                            cancelledAt: requestedCancelAt || new Date(),
                            ...(resolvedEndDate ? { endDate: resolvedEndDate } : {}),
                        },
                    });
                    return true;
                }
                return false;
            }

            if (grStatus === 'alive') {
                if (!existing.autoRenew || existing.status !== 'active' || !existing.isActive) {
                    await prisma.subscription.update({
                        where: { userId },
                        data: {
                            isActive: true,
                            autoRenew: true,
                            status: 'active',
                            cancelledAt: null,
                        },
                    });
                    return true;
                }
            }

            return false;
        } catch (error) {
            console.warn('[GumroadSync] No se pudo reconciliar suscripción con Gumroad API:', error);
            return false;
        }
    }
}

export default new GumroadWebhookService();
