import nodemailer from 'nodemailer';
import envs from '../../config/env';

export interface SendEmailOptions {
    to: string;
    subject: string;
    html: string;
}

class EmailService {
    /**
     * Envía un correo intentando primero con Resend API (alta entregabilidad y velocidad).
     * Si Resend no está configurado o falla (ej. límite de 100 correos/día), hace fallback automático a Hostinger SMTP.
     * Si ninguno está configurado (desarrollo local sin credenciales aún), imprime el contenido en consola.
     */
    async sendEmail({ to, subject, html }: SendEmailOptions): Promise<{ provider: 'resend' | 'smtp' | 'console'; success: boolean }> {
        // 1. Intento Primario: Resend API (vía fetch nativo de Node 22)
        if (envs.RESEND_API_KEY) {
            try {
                const response = await fetch('https://api.resend.com/emails', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${envs.RESEND_API_KEY}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        from: envs.EMAIL_FROM,
                        to: [to],
                        subject,
                        html,
                    }),
                });

                if (response.ok) {
                    return { provider: 'resend', success: true };
                }

                const errBody = await response.text();
                console.warn(`[EmailService] Resend devolvió status ${response.status}: ${errBody}. Intentando fallback a SMTP Hostinger...`);
            } catch (error) {
                console.warn('[EmailService] Error de red con Resend, intentando fallback a SMTP Hostinger:', error);
            }
        }

        // 2. Intento Secundario (Fallback): Hostinger SMTP con Nodemailer
        if (envs.SMTP_USER && envs.SMTP_PASSWORD) {
            try {
                const transporter = nodemailer.createTransport({
                    host: envs.SMTP_HOST,
                    port: envs.SMTP_PORT,
                    secure: envs.SMTP_SECURE,
                    auth: {
                        user: envs.SMTP_USER,
                        pass: envs.SMTP_PASSWORD,
                    },
                });

                await transporter.sendMail({
                    from: `"SimpleEnglish" <${envs.SMTP_USER}>`,
                    to,
                    subject,
                    html,
                });

                return { provider: 'smtp', success: true };
            } catch (error) {
                console.error('[EmailService] Error enviando correo por SMTP Hostinger:', error);
            }
        }

        // 3. Modo Desarrollo (Sin credenciales configuradas todavía)
        console.log('====================================================');
        console.log('📧 [EmailService - MODO SIMULACIÓN / SIN CREDENCIALES]');
        console.log(`Para: ${to}`);
        console.log(`Asunto: ${subject}`);
        console.log(`HTML:\n${html}`);
        console.log('====================================================');
        return { provider: 'console', success: true };
    }

    async sendVerificationEmail(to: string, firstName: string, token: string): Promise<void> {
        const verifyUrl = `${envs.FRONTEND_URL.replace(/\/+$/, '')}/verify-email?token=${encodeURIComponent(token)}`;
        const name = firstName || 'estudiante';

        const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
            <h2 style="color: #111827;">¡Bienvenido a SimpleEnglish, ${name}! 🎉</h2>
            <p style="color: #4b5563; font-size: 16px; line-height: 1.5;">
                Gracias por registrarte. Para activar tu cuenta y empezar a aprender inglés con nuestras historias interactivas, confirma tu correo electrónico haciendo clic en el siguiente botón:
            </p>
            <div style="text-align: center; margin: 32px 0;">
                <a href="${verifyUrl}" style="background-color: #2563eb; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
                    Verificar mi correo
                </a>
            </div>
            <p style="color: #6b7280; font-size: 14px;">
                También puedes usar tu código/token de verificación directamente: <strong>${token}</strong>
            </p>
            <p style="color: #9ca3af; font-size: 12px; margin-top: 24px;">
                Si no creaste esta cuenta, puedes ignorar este mensaje.
            </p>
        </div>
        `;

        await this.sendEmail({
            to,
            subject: 'Verifica tu cuenta en SimpleEnglish',
            html,
        });
    }

    async sendPasswordResetEmail(to: string, firstName: string, token: string): Promise<void> {
        const resetUrl = `${envs.FRONTEND_URL.replace(/\/+$/, '')}/reset-password?token=${encodeURIComponent(token)}`;
        const name = firstName || 'estudiante';

        const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
            <h2 style="color: #111827;">Recuperación de contraseña 🔐</h2>
            <p style="color: #4b5563; font-size: 16px; line-height: 1.5;">
                Hola ${name}, recibimos una solicitud para restablecer tu contraseña en SimpleEnglish. Haz clic en el siguiente botón para crear una nueva contraseña (este enlace expira en 1 hora):
            </p>
            <div style="text-align: center; margin: 32px 0;">
                <a href="${resetUrl}" style="background-color: #2563eb; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
                    Restablecer contraseña
                </a>
            </div>
            <p style="color: #6b7280; font-size: 14px;">
                Código de recuperación: <strong>${token}</strong>
            </p>
            <p style="color: #9ca3af; font-size: 12px; margin-top: 24px;">
                Si no solicitaste un cambio de contraseña, ignora este correo; tu cuenta sigue segura.
            </p>
        </div>
        `;

        await this.sendEmail({
            to,
            subject: 'Recupera tu contraseña en SimpleEnglish',
            html,
        });
    }

    async sendProWelcomeEmail(
        to: string,
        firstName: string,
        planDisplayName: string,
        endDate: Date | null
    ): Promise<void> {
        const appUrl = `${envs.FRONTEND_URL.replace(/\/+$/, '')}/stories`;
        const name = firstName || 'estudiante';
        const formattedEnd = endDate
            ? endDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
            : 'Sin vencimiento';

        const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
            <h2 style="color: #111827;">¡Bienvenido a SimpleEnglish Pro, ${name}! 🚀</h2>
            <p style="color: #4b5563; font-size: 16px; line-height: 1.5;">
                Tu suscripción <strong>${planDisplayName}</strong> ya está activa. Ya tienes acceso ilimitado a todas las historias A1, A2 y B1, rutas progresivas y clips completos.
            </p>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px; margin: 20px 0;">
                <p style="margin: 0; color: #334155; font-size: 14px;">
                    <strong>Plan:</strong> ${planDisplayName}<br />
                    <strong>Acceso activo hasta:</strong> ${formattedEnd}
                </p>
            </div>
            <div style="text-align: center; margin: 28px 0;">
                <a href="${appUrl}" style="background-color: #2563eb; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
                    Ir a mis historias Pro
                </a>
            </div>
            <p style="color: #6b7280; font-size: 13px;">
                Puedes gestionar o cancelar tu renovación en cualquier momento desde tu perfil en SimpleEnglish o desde tu recibo de Gumroad.
            </p>
        </div>
        `;

        await this.sendEmail({
            to,
            subject: '🎉 Tu acceso a SimpleEnglish Pro está activo',
            html,
        });
    }
}

export default new EmailService();

