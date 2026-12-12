import dotenv from 'dotenv';

dotenv.config();

const envs = {
    PORT: process.env.PORT,
    // DATABASE
    DB_URL: process.env.DATABASE_URL,
    // JWT
    JWT_SECRET: process.env.JWT_SECRET || 'fallback-secret-key-for-development',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
    // CLOUDFLARE R2
    AWS_CUSTOM_DOMAIN: process.env.AWS_CUSTOM_DOMAIN,
    AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
    AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
    AWS_STORAGE_BUCKET_NAME: process.env.AWS_STORAGE_BUCKET_NAME,
    AWS_ENDPOINT: process.env.AWS_ENDPOINT,
    // FRONTEND URL (para links de verificación y recuperación)
    FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
    // GOOGLE OAUTH
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',
    // EMAIL: RESEND (PRIMARIO)
    RESEND_API_KEY: process.env.RESEND_API_KEY || '',
    EMAIL_FROM: process.env.EMAIL_FROM || 'SimpleEnglish <onboarding@resend.dev>',
    // EMAIL: HOSTINGER SMTP (FALLBACK / RESPALDO)
    SMTP_HOST: process.env.SMTP_HOST || 'smtp.hostinger.com',
    SMTP_PORT: Number(process.env.SMTP_PORT || 465),
    SMTP_SECURE: process.env.SMTP_SECURE !== 'false',
    SMTP_USER: process.env.SMTP_USER || '',
    SMTP_PASSWORD: process.env.SMTP_PASSWORD || '',
    // PAGOS: GUMROAD (MERCHANT OF RECORD)
    GUMROAD_SELLER_ID: process.env.GUMROAD_SELLER_ID || '',
    GUMROAD_ACCESS_TOKEN: process.env.GUMROAD_ACCESS_TOKEN || '',
    GUMROAD_WEBHOOK_SECRET: process.env.GUMROAD_WEBHOOK_SECRET || '',
    GUMROAD_PRODUCT_ID: process.env.GUMROAD_PRODUCT_ID || '',
    GUMROAD_CHECKOUT_URL_MONTHLY: process.env.GUMROAD_CHECKOUT_URL_MONTHLY || '',
    GUMROAD_CHECKOUT_URL_YEARLY: process.env.GUMROAD_CHECKOUT_URL_YEARLY || '',
    GUMROAD_MANAGE_FALLBACK_URL: process.env.GUMROAD_MANAGE_FALLBACK_URL || 'https://app.gumroad.com/library',
};

export default envs;