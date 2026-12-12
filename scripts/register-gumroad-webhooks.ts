import envs from '../src/config/env';

/**
 * Registra automáticamente las Resource Subscriptions de Gumroad para recibir
 * todos los eventos del ciclo de vida de una membresía en /api/webhooks/gumroad.
 *
 * Uso:
 *   GUMROAD_ACCESS_TOKEN=... WEBHOOK_POST_URL=https://apistories.codigosimple.dev/api/webhooks/gumroad npx tsx scripts/register-gumroad-webhooks.ts
 */
const RESOURCES = [
    'sale',
    'refund',
    'dispute',
    'cancellation',
    'subscription_updated',
    'subscription_ended',
    'subscription_restarted',
] as const;

async function main() {
    const accessToken = envs.GUMROAD_ACCESS_TOKEN;
    const postUrl =
        process.env.WEBHOOK_POST_URL || 'https://apistories.codigosimple.dev/api/webhooks/gumroad';

    if (!accessToken) {
        console.error('❌ Falta GUMROAD_ACCESS_TOKEN en tu .env');
        process.exit(1);
    }

    console.log(`🔗 Registrando webhooks de Gumroad hacia: ${postUrl}\n`);

    for (const resource of RESOURCES) {
        const body = new URLSearchParams({
            access_token: accessToken,
            resource_name: resource,
            post_url: postUrl,
        });

        const res = await fetch('https://api.gumroad.com/v2/resource_subscriptions', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: body.toString(),
        });

        const json = await res.json();
        if (res.ok && (json as any).success) {
            console.log(`✅ ${resource} -> registrado correctamente`);
        } else {
            console.warn(`⚠️ ${resource} -> respuesta (${res.status}):`, json);
        }
    }
}

main().catch((err) => {
    console.error('Error registrando webhooks en Gumroad:', err);
    process.exit(1);
});
