"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadAudio = void 0;
const multer_1 = __importDefault(require("multer"));
const AppError_1 = __importDefault(require("../errors/AppError"));
// Almacenar en memoria RAM para procesar y enviar directamente a Cloudflare R2
const storage = multer_1.default.memoryStorage();
exports.uploadAudio = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: 30 * 1024 * 1024, // Máximo 30MB
    },
    fileFilter: (req, file, cb) => {
        // Permitir tipos de audio comunes
        const allowedMimeTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a', 'audio/x-m4a'];
        if (allowedMimeTypes.includes(file.mimetype) || file.originalname.match(/\.(mp3|wav|ogg|m4a)$/i)) {
            cb(null, true);
        }
        else {
            cb(new AppError_1.default(400, 'Solo se permiten archivos de audio válidos (.mp3, .wav, .ogg, .m4a)'));
        }
    },
});
//# sourceMappingURL=upload.js.map