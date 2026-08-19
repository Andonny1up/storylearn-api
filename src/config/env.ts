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
};

export default envs;