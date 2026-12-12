import assert from 'assert';
import { prisma } from '../src/config/database';
import envs from '../src/config/env';
import gumroadService from '../src/modules/webhooks/gumroad.service';
import { evaluateProAccess } from '../src/shared/utils/proAccess';

/**
 * Prueba integral del ciclo de vida de suscripciones Gumroad (8 escenarios reales).
 * Crea un usuario temporal, ejecuta todos los webhooks reales y limpia todo en finally {}.
 */
async function main() {
    const uniqueTag = Date.now();
    const testEmail = `lifecycle_test_${uniqueTag}@simpleenglish.local`;
    const differentBuyerEmail = `paypal_diferente_${uniqueTag}@yahoo.com`;
    const sellerId = envs.GUMROAD_SELLER_ID || '2LlWP2iTkqHgfdvd3-NOfw==';
    const productId = envs.GUMROAD_PRODUCT_ID || 'SboY6k0ingKOZH-36lvZOA==';
    const subId = `sub_lifecycle_${uniqueTag}`;
    const sale1Id = `sale_init_${uniqueTag}`;
    const sale2Id = `sale_renew_${uniqueTag}`;

    const user = await prisma.user.create({
        data: {
            email: testEmail,
            username: `lifecycle_${uniqueTag}`,
            password: 'hashed_dummy_password',
            firstName: 'Test',
            lastName: 'Lifecycle',
            emailVerified: true,
            isActive: true,
        },
    });

    try {
        console.log(`🧪 Usuario temporal creado (id=${user.id}). Ejecutando 8 escenarios...\n`);

        // 1. COMPRA INICIAL ANUAL ($29.99) con correo de pago distinto + url_params.user_id
        const r1 = await gumroadService.handlePing({
            resource_name: 'sale',
            sale_id: sale1Id,
            subscription_id: subId,
            seller_id: sellerId,
            product_id: productId,
            product_name: 'SimpleEnglish Pro',
            recurrence: 'yearly',
            price: '2999',
            currency: 'usd',
            email: differentBuyerEmail,
            url_params: { user_id: String(user.id) },
        });
        assert.strictEqual(r1.handled, true, 'Escenario 1 debe procesarse');
        let sub = await prisma.subscription.findUnique({ where: { userId: user.id }, include: { plan: true } });
        assert(sub && sub.isActive && sub.plan?.name === 'pro_yearly', 'Debe activar pro_yearly');
        assert.strictEqual(evaluateProAccess(user, sub).isPro, true, 'Debe tener acceso Pro');
        const originalStartDate = sub.startDate.getTime();
        console.log('✅ 1/8 Compra inicial anual ($29.99) con correo distinto vinculada por user_id');

        // 2. REINTENTO DUPLICADO DEL MISMO PING (idempotencia)
        const r2 = await gumroadService.handlePing({
            resource_name: 'sale',
            sale_id: sale1Id,
            subscription_id: subId,
            seller_id: sellerId,
            product_id: productId,
            recurrence: 'yearly',
            price: '2999',
            currency: 'usd',
            email: differentBuyerEmail,
        });
        assert.strictEqual(r2.duplicate, true, 'Escenario 2 debe detectarse como duplicado');
        console.log('✅ 2/8 Reintento duplicado de Gumroad ignorado limpiamente (idempotencia)');

        // 3. RENOVACIÓN AUTOMÁTICA SIN url_params (solo subscription_id + correo distinto)
        // Simulamos que faltaban pocos días para vencer antes de la renovación
        const nearlyExpired = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
        await prisma.subscription.update({
            where: { userId: user.id },
            data: { endDate: nearlyExpired },
        });

        const r3 = await gumroadService.handlePing({
            resource_name: 'sale',
            sale_id: sale2Id,
            subscription_id: subId,
            seller_id: sellerId,
            product_id: productId,
            recurrence: 'yearly',
            price: '2999',
            currency: 'usd',
            email: differentBuyerEmail,
            is_recurring_charge: 'true',
            // Nota: SIN url_params, exactamente como envía Gumroad al renovar automáticamente
        });
        assert.strictEqual(r3.handled, true, 'Escenario 3 (renovación) debe procesarse');
        sub = await prisma.subscription.findUnique({ where: { userId: user.id }, include: { plan: true } });
        assert(sub && sub.isActive && sub.renewedAt !== null, 'Debe registrar renewedAt');
        assert.strictEqual(sub.paymentId, sale2Id, 'Debe actualizar paymentId al nuevo cobro');
        assert.strictEqual(sub.startDate.getTime(), originalStartDate, 'Debe conservar startDate original');
        assert(sub.endDate && sub.endDate.getTime() > Date.now() + 360 * 86400000, 'Debe extender endDate ~1 año');
        const renewHistory = await prisma.subscriptionHistory.findFirst({
            where: { userId: user.id, action: 'renewed' },
        });
        assert(renewHistory && Number(renewHistory.amountPaid) === 29.99, 'Debe auditar action=renewed en historial');
        console.log('✅ 3/8 Renovación automática SIN url_params extendió endDate +1 año y registró "renewed"');

        // 4. CANCELACIÓN por comprador (con user_id de 64 bits de Gumroad que antes causaba 500)
        const futureCancelEnd = new Date(Date.now() + 300 * 86400000).toISOString();
        const r4 = await gumroadService.handlePing({
            resource_name: 'cancellation',
            subscription_id: subId,
            user_id: '9716892212135', // ID 64-bit de Gumroad
            user_email: differentBuyerEmail,
            seller_id: sellerId,
            product_id: productId,
            cancelled_by_buyer: 'true',
            cancelled_at: futureCancelEnd,
        });
        assert.strictEqual(r4.handled, true, 'Escenario 4 (cancelación) debe responder OK');
        sub = await prisma.subscription.findUnique({ where: { userId: user.id }, include: { plan: true } });
        const accessAfterCancel = evaluateProAccess(user, sub);
        assert.strictEqual(sub?.autoRenew, false, 'autoRenew debe ser false');
        assert.strictEqual(sub?.status, 'cancelled', 'status debe ser cancelled');
        assert.strictEqual(accessAfterCancel.isPro, true, 'Debe conservar Pro hasta endDate');
        assert.strictEqual(accessAfterCancel.isCancelledPendingEnd, true, 'Debe marcar isCancelledPendingEnd=true');
        console.log('✅ 4/8 Cancelación con user_id 64-bit procesada sin HTTP 500 (conserva acceso hasta endDate)');

        // 5. REACTIVACIÓN antes de vencer
        const r5 = await gumroadService.handlePing({
            resource_name: 'subscription_restarted',
            subscription_id: subId,
            user_id: '9716892212135',
            seller_id: sellerId,
            product_id: productId,
            restarted_at: new Date().toISOString(),
        });
        assert.strictEqual(r5.handled, true, 'Escenario 5 (reactivación) debe procesarse');
        sub = await prisma.subscription.findUnique({ where: { userId: user.id }, include: { plan: true } });
        assert.strictEqual(sub?.autoRenew, true, 'autoRenew restaurado a true');
        assert.strictEqual(sub?.status, 'active', 'status restaurado a active');
        console.log('✅ 5/8 Reactivación restauró autoRenew=true y status="active"');

        // 6. FALLO DE PAGO / FIN DE SUSCRIPCIÓN (subscription_ended)
        const r6 = await gumroadService.handlePing({
            resource_name: 'subscription_ended',
            subscription_id: subId,
            user_id: '9716892212135',
            seller_id: sellerId,
            product_id: productId,
            ended_at: new Date().toISOString(),
            ended_reason: 'failed_payment',
        });
        assert.strictEqual(r6.handled, true, 'Escenario 6 (subscription_ended) debe procesarse');
        sub = await prisma.subscription.findUnique({ where: { userId: user.id }, include: { plan: true } });
        assert.strictEqual(sub?.isActive, false, 'isActive debe pasar a false');
        assert.strictEqual(sub?.status, 'expired', 'status debe pasar a expired');
        assert.strictEqual(evaluateProAccess(user, sub).isPro, false, 'Acceso Pro debe cortarse automáticamente');
        console.log('✅ 6/8 Fallo de pago (subscription_ended) bloqueó acceso Pro automáticamente');

        // 7. CORTE AUTOMÁTICO POR FECHA VENCIDA (incluso si el webhook nunca llegara)
        const expiredSub = await prisma.subscription.update({
            where: { userId: user.id },
            data: {
                isActive: true,
                status: 'active',
                endDate: new Date(Date.now() - 60 * 60 * 1000), // venció hace 1 hora
            },
            include: { plan: true },
        });
        assert.strictEqual(
            evaluateProAccess(user, expiredSub).isPro,
            false,
            'Si endDate ya pasó, evaluateProAccess DEBE devolver false aunque isActive sea true'
        );
        console.log('✅ 7/8 Corte de seguridad por fecha vencida bloquea acceso aunque falle un webhook');

        // 8. REEMBOLSO (refund)
        await prisma.subscription.update({
            where: { userId: user.id },
            data: { isActive: true, status: 'active', endDate: new Date(Date.now() + 30 * 86400000) },
        });
        const r8 = await gumroadService.handlePing({
            resource_name: 'refund',
            sale_id: sale2Id,
            subscription_id: subId,
            seller_id: sellerId,
            product_id: productId,
            price: '2999',
            currency: 'usd',
            refunded: 'true',
        });
        assert.strictEqual(r8.handled, true, 'Escenario 8 (refund) debe procesarse');
        sub = await prisma.subscription.findUnique({ where: { userId: user.id }, include: { plan: true } });
        assert.strictEqual(sub?.isActive, false, 'Reembolso debe desactivar isActive');
        assert.strictEqual(sub?.status, 'refunded', 'Reembolso debe marcar status=refunded');
        assert.strictEqual(evaluateProAccess(user, sub).isPro, false, 'Reembolso revoca acceso Pro al instante');
        console.log('✅ 8/8 Reembolso (refund) revocó el acceso Pro de inmediato');

        console.log('\n🎉 TODOS LOS 8 ESCENARIOS DEL CICLO DE VIDA PASARON AL 100%!');
    } finally {
        await prisma.user.delete({ where: { id: user.id } });
        console.log(`🧹 Usuario temporal (id=${user.id}) y sus datos de prueba eliminados de NeonDB.`);
        await prisma.$disconnect();
    }
}

main().catch((err) => {
    console.error('❌ Falló la prueba de ciclo de vida:', err);
    process.exit(1);
});
