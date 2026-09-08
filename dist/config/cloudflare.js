"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.r2Client = void 0;
exports.uploadFileToR2 = uploadFileToR2;
const client_s3_1 = require("@aws-sdk/client-s3");
const env_1 = __importDefault(require("./env"));
const AppError_1 = __importDefault(require("../shared/errors/AppError"));
// Cliente S3 configurado para Cloudflare R2
exports.r2Client = new client_s3_1.S3Client({
    region: 'auto',
    ...(env_1.default.AWS_ENDPOINT ? { endpoint: env_1.default.AWS_ENDPOINT } : {}),
    credentials: {
        accessKeyId: env_1.default.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: env_1.default.AWS_SECRET_ACCESS_KEY || '',
    },
});
/**
 * Sube un archivo a Cloudflare R2 y retorna la clave relativa guardada (ej. audio/stories/12345_dialogo.mp3)
 * y la URL pública completa.
 */
async function uploadFileToR2(fileBuffer, originalFileName, mimeType, folder = 'audio/stories') {
    if (!env_1.default.AWS_STORAGE_BUCKET_NAME) {
        throw new AppError_1.default(500, 'Cloudflare R2 Bucket Name no está configurado en las variables de entorno');
    }
    // Normalizar nombre de archivo (reemplazar espacios y caracteres raros)
    const sanitizedName = originalFileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const timestamp = Date.now();
    const key = `${folder}/${timestamp}_${sanitizedName}`;
    const command = new client_s3_1.PutObjectCommand({
        Bucket: env_1.default.AWS_STORAGE_BUCKET_NAME,
        Key: key,
        Body: fileBuffer,
        ContentType: mimeType,
    });
    try {
        await exports.r2Client.send(command);
        const domain = env_1.default.AWS_CUSTOM_DOMAIN || process.env.AWS_S3_CUSTOM_DOMAIN || '';
        const cleanDomain = domain.startsWith('http')
            ? domain.replace(/\/+$/, '')
            : `https://${domain.replace(/\/+$/, '')}`;
        const publicUrl = `${cleanDomain}/${key}`;
        return { key, publicUrl };
    }
    catch (error) {
        console.error('Error al subir archivo a Cloudflare R2:', error);
        throw new AppError_1.default(500, `Error al subir archivo a Cloudflare R2: ${error.message}`);
    }
}
//# sourceMappingURL=cloudflare.js.map