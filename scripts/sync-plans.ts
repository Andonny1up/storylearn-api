import { prisma } from '../src/config/database';
import envs from '../src/config/env';

/**
 * Sincroniza los planes comerciales de SimpleEnglish en PostgreSQL sin tocar suscripciones existentes.
 * - free: $0 (público)
 * - pro_monthly: $4.99 / 30 días (público)
 * - pro_yearly: $29.99 / 365 días (público - Oferta Fundador)
 * - pro / premium (legado): marcados como isPublic=false para no afectar usuarios existentes
 */
async function main() {
    // 1. Actualizar plan free
    await prisma.plan.upsert({
        where: { name: 'free' },
        update: {
            displayName: 'Plan Gratuito',
            price: 0,
            durationDays: 0,
            billingInterval: 'free',
            hasUnlimitedStories: false,
            hasAiConversation: false,
            isPublic: true,
            description: 'Acceso a historias gratuitas seleccionadas, Clips, Práctica y seguimiento CEFR.',
        },
        create: {
            name: 'free',
            displayName: 'Plan Gratuito',
            price: 0,
            durationDays: 0,
            billingInterval: 'free',
            hasUnlimitedStories: false,
            hasAiConversation: false,
            maxStoriesPerMonth: null,
            isPublic: true,
            description: 'Acceso a historias gratuitas seleccionadas, Clips, Práctica y seguimiento CEFR.',
        },
    });

    // 2. Plan Pro Mensual ($4.99/mes)
    await prisma.plan.upsert({
        where: { name: 'pro_monthly' },
        update: {
            displayName: 'SimpleEnglish Pro Mensual',
            price: 4.99,
            durationDays: 30,
            billingInterval: 'monthly',
            hasUnlimitedStories: true,
            hasAiConversation: false,
            maxStoriesPerMonth: null,
            isPublic: true,
            providerRecurrence: 'monthly',
            providerProductId: envs.GUMROAD_PRODUCT_ID || null,
            checkoutUrl: envs.GUMROAD_CHECKOUT_URL_MONTHLY || null,
            description: 'Acceso ilimitado a todas las historias A1, A2 y B1, rutas progresivas y clips completos.',
        },
        create: {
            name: 'pro_monthly',
            displayName: 'SimpleEnglish Pro Mensual',
            price: 4.99,
            durationDays: 30,
            billingInterval: 'monthly',
            hasUnlimitedStories: true,
            hasAiConversation: false,
            maxStoriesPerMonth: null,
            isPublic: true,
            providerRecurrence: 'monthly',
            providerProductId: envs.GUMROAD_PRODUCT_ID || null,
            checkoutUrl: envs.GUMROAD_CHECKOUT_URL_MONTHLY || null,
            description: 'Acceso ilimitado a todas las historias A1, A2 y B1, rutas progresivas y clips completos.',
        },
    });

    // 3. Plan Pro Anual Fundador ($29.99/año -> $2.50/mes)
    await prisma.plan.upsert({
        where: { name: 'pro_yearly' },
        update: {
            displayName: 'SimpleEnglish Pro Anual (Fundador)',
            price: 29.99,
            durationDays: 365,
            billingInterval: 'yearly',
            hasUnlimitedStories: true,
            hasAiConversation: false,
            maxStoriesPerMonth: null,
            isPublic: true,
            providerRecurrence: 'yearly',
            providerProductId: envs.GUMROAD_PRODUCT_ID || null,
            checkoutUrl: envs.GUMROAD_CHECKOUT_URL_YEARLY || null,
            description: 'Oferta de lanzamiento: ahorra 50% (equivale a $2.50/mes) con acceso ilimitado todo el año.',
        },
        create: {
            name: 'pro_yearly',
            displayName: 'SimpleEnglish Pro Anual (Fundador)',
            price: 29.99,
            durationDays: 365,
            billingInterval: 'yearly',
            hasUnlimitedStories: true,
            hasAiConversation: false,
            maxStoriesPerMonth: null,
            isPublic: true,
            providerRecurrence: 'yearly',
            providerProductId: envs.GUMROAD_PRODUCT_ID || null,
            checkoutUrl: envs.GUMROAD_CHECKOUT_URL_YEARLY || null,
            description: 'Oferta de lanzamiento: ahorra 50% (equivale a $2.50/mes) con acceso ilimitado todo el año.',
        },
    });

    // 4. Ocultar planes legados ("pro" $9.99 y "premium" $19.99) de la tienda pública sin borrarlos
    await prisma.plan.updateMany({
        where: { name: { in: ['pro', 'premium'] } },
        data: { isPublic: false },
    });

    const plans = await prisma.plan.findMany({ orderBy: { price: 'asc' } });
    console.log('Planes sincronizados:', plans.map((p) => ({
        id: p.id,
        name: p.name,
        displayName: p.displayName,
        price: p.price.toString(),
        billingInterval: p.billingInterval,
        isPublic: p.isPublic,
    })));
}

main()
    .catch((err) => {
        console.error('Error sincronizando planes:', err);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
