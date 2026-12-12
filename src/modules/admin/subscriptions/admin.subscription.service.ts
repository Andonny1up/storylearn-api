import adminSubscriptionRepository from './admin.subscription.repository';
import AppError from '../../../shared/errors/AppError';
import { prisma } from '../../../config/database';

class AdminSubscriptionService {
    // --- PLANES ---
    async listPlans() {
        return adminSubscriptionRepository.findAllPlans();
    }

    async getPlanById(id: number) {
        const plan = await adminSubscriptionRepository.findPlanById(id);
        if (!plan) throw new AppError(404, 'Plan no encontrado');
        return plan;
    }

    async createPlan(data: {
        name: string;
        price: number;
        durationDays: number;
        hasUnlimitedStories?: boolean;
        hasAiConversation?: boolean;
        maxStoriesPerMonth?: number;
        description?: string;
    }) {
        if (!data.name || !data.name.trim()) throw new AppError(400, 'El nombre del plan es obligatorio');
        if (data.price === undefined || data.price < 0) throw new AppError(400, 'El precio debe ser un número mayor o igual a 0');
        if (!data.durationDays || data.durationDays <= 0) throw new AppError(400, 'La duración en días debe ser mayor a 0');

        const existing = await adminSubscriptionRepository.findPlanByName(data.name.trim().toLowerCase());
        if (existing) throw new AppError(400, `Ya existe un plan con el nombre "${data.name}"`);

        return adminSubscriptionRepository.createPlan({
            name: data.name.trim().toLowerCase(),
            price: data.price,
            durationDays: Number(data.durationDays),
            hasUnlimitedStories: Boolean(data.hasUnlimitedStories),
            hasAiConversation: Boolean(data.hasAiConversation),
            maxStoriesPerMonth: data.maxStoriesPerMonth ? Number(data.maxStoriesPerMonth) : null,
            description: data.description?.trim() || null,
        });
    }

    async updatePlan(id: number, data: {
        name?: string;
        price?: number;
        durationDays?: number;
        hasUnlimitedStories?: boolean;
        hasAiConversation?: boolean;
        maxStoriesPerMonth?: number | null;
        description?: string | null;
    }) {
        const plan = await adminSubscriptionRepository.findPlanById(id);
        if (!plan) throw new AppError(404, 'Plan no encontrado');

        const updatePayload: any = {};

        if (data.name !== undefined) {
            const cleanName = data.name.trim().toLowerCase();
            if (!cleanName) throw new AppError(400, 'El nombre no puede estar vacío');
            const existing = await adminSubscriptionRepository.findPlanByName(cleanName);
            if (existing && existing.id !== id) {
                throw new AppError(400, `Ya existe un plan con el nombre "${cleanName}"`);
            }
            updatePayload.name = cleanName;
        }

        if (data.price !== undefined) updatePayload.price = Number(data.price);
        if (data.durationDays !== undefined) updatePayload.durationDays = Number(data.durationDays);
        if (data.hasUnlimitedStories !== undefined) updatePayload.hasUnlimitedStories = Boolean(data.hasUnlimitedStories);
        if (data.hasAiConversation !== undefined) updatePayload.hasAiConversation = Boolean(data.hasAiConversation);
        if (data.maxStoriesPerMonth !== undefined) updatePayload.maxStoriesPerMonth = data.maxStoriesPerMonth ? Number(data.maxStoriesPerMonth) : null;
        if (data.description !== undefined) updatePayload.description = data.description?.trim() || null;

        return adminSubscriptionRepository.updatePlan(id, updatePayload);
    }

    async deletePlan(id: number) {
        const plan = await adminSubscriptionRepository.findPlanById(id);
        if (!plan) throw new AppError(404, 'Plan no encontrado');

        return adminSubscriptionRepository.deletePlan(id);
    }

    // --- SUSCRIPCIONES ---
    async listSubscriptions(filters: { isActive?: boolean; planId?: number; userId?: number }) {
        const subscriptions = await adminSubscriptionRepository.findAllSubscriptions(filters);
        return subscriptions.map((sub) => {
            let daysRemaining = 0;
            if (sub.endDate) {
                const diffMs = new Date(sub.endDate).getTime() - Date.now();
                daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
            }
            return {
                ...sub,
                daysRemaining,
                days_remaining: daysRemaining,
            };
        });
    }

    async assignSubscription(data: { userId: number; planId: number; durationDays?: number | null; lifetime?: boolean; paymentId?: string }) {
        const user = await prisma.user.findUnique({ where: { id: Number(data.userId) } });
        if (!user) throw new AppError(404, 'Usuario no encontrado');

        const plan = await adminSubscriptionRepository.findPlanById(Number(data.planId));
        if (!plan) throw new AppError(404, 'Plan no encontrado');

        const days = data.lifetime
            ? null
            : data.durationDays !== undefined && data.durationDays !== null
              ? Number(data.durationDays)
              : plan.durationDays > 0
                ? plan.durationDays
                : null;

        const sub = await adminSubscriptionRepository.assignOrUpdateSubscription(
            user.id,
            plan.id,
            days,
            data.paymentId
        );

        let daysRemaining: number | null = null;
        if (sub.endDate) {
            const diffMs = new Date(sub.endDate).getTime() - Date.now();
            daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
        }

        return {
            ...sub,
            daysRemaining,
            days_remaining: daysRemaining,
        };
    }

    async updateSubscription(id: number, data: {
        planId?: number;
        endDate?: string | Date;
        isActive?: boolean;
        autoRenew?: boolean;
        paymentId?: string | null;
    }) {
        const sub = await adminSubscriptionRepository.findSubscriptionById(id);
        if (!sub) throw new AppError(404, 'Suscripción no encontrada');

        const updatePayload: any = {};
        if (data.planId !== undefined) {
            const plan = await adminSubscriptionRepository.findPlanById(Number(data.planId));
            if (!plan) throw new AppError(404, 'Plan no encontrado');
            updatePayload.plan = { connect: { id: plan.id } };
        }

        if (data.endDate !== undefined) updatePayload.endDate = new Date(data.endDate);
        if (data.isActive !== undefined) updatePayload.isActive = Boolean(data.isActive);
        if (data.autoRenew !== undefined) updatePayload.autoRenew = Boolean(data.autoRenew);
        if (data.paymentId !== undefined) updatePayload.paymentId = data.paymentId ? data.paymentId.trim() : null;

        const updated = await adminSubscriptionRepository.updateSubscription(id, updatePayload);

        let daysRemaining = 0;
        if (updated.endDate) {
            const diffMs = new Date(updated.endDate).getTime() - Date.now();
            daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
        }

        return {
            ...updated,
            daysRemaining,
            days_remaining: daysRemaining,
        };
    }
}

export default new AdminSubscriptionService();
