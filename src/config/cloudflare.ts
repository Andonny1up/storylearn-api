import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import envs from './env';
import AppError from '../shared/errors/AppError';

// Cliente S3 configurado para Cloudflare R2
export const r2Client = new S3Client({
    region: 'auto',
    ...(envs.AWS_ENDPOINT ? { endpoint: envs.AWS_ENDPOINT } : {}),
    credentials: {
        accessKeyId: envs.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: envs.AWS_SECRET_ACCESS_KEY || '',
    },
});

/**
 * Sube un archivo a Cloudflare R2 y retorna la clave relativa guardada (ej. audio/stories/12345_dialogo.mp3)
 * y la URL pública completa.
 */
export async function uploadFileToR2(
    fileBuffer: Buffer,
    originalFileName: string,
    mimeType: string,
    folder: string = 'audio/stories'
): Promise<{ key: string; publicUrl: string }> {
    if (!envs.AWS_STORAGE_BUCKET_NAME) {
        throw new AppError(500, 'Cloudflare R2 Bucket Name no está configurado en las variables de entorno');
    }

    // Normalizar nombre de archivo (reemplazar espacios y caracteres raros)
    const sanitizedName = originalFileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const timestamp = Date.now();
    const key = `${folder}/${timestamp}_${sanitizedName}`;

    const command = new PutObjectCommand({
        Bucket: envs.AWS_STORAGE_BUCKET_NAME,
        Key: key,
        Body: fileBuffer,
        ContentType: mimeType,
    });

    try {
        await r2Client.send(command);

        const domain = envs.AWS_CUSTOM_DOMAIN || process.env.AWS_S3_CUSTOM_DOMAIN || '';
        const cleanDomain = domain.startsWith('http')
            ? domain.replace(/\/+$/, '')
            : `https://${domain.replace(/\/+$/, '')}`;

        const publicUrl = `${cleanDomain}/${key}`;

        return { key, publicUrl };
    } catch (error: any) {
        console.error('Error al subir archivo a Cloudflare R2:', error);
        throw new AppError(500, `Error al subir archivo a Cloudflare R2: ${error.message}`);
    }
}
