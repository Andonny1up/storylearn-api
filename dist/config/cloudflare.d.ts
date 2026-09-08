import { S3Client } from '@aws-sdk/client-s3';
export declare const r2Client: S3Client;
/**
 * Sube un archivo a Cloudflare R2 y retorna la clave relativa guardada (ej. audio/stories/12345_dialogo.mp3)
 * y la URL pública completa.
 */
export declare function uploadFileToR2(fileBuffer: Buffer, originalFileName: string, mimeType: string, folder?: string): Promise<{
    key: string;
    publicUrl: string;
}>;
//# sourceMappingURL=cloudflare.d.ts.map