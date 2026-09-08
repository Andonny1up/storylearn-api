import multer from 'multer';
import AppError from '../errors/AppError';

// Almacenar en memoria RAM para procesar y enviar directamente a Cloudflare R2
const storage = multer.memoryStorage();

export const uploadAudio = multer({
    storage,
    limits: {
        fileSize: 30 * 1024 * 1024, // Máximo 30MB
    },
    fileFilter: (req, file, cb) => {
        // Permitir tipos de audio comunes
        const allowedMimeTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a', 'audio/x-m4a'];
        if (allowedMimeTypes.includes(file.mimetype) || file.originalname.match(/\.(mp3|wav|ogg|m4a)$/i)) {
            cb(null, true);
        } else {
            cb(new AppError(400, 'Solo se permiten archivos de audio válidos (.mp3, .wav, .ogg, .m4a)'));
        }
    },
});
