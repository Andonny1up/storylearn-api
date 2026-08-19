"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const progress_repository_1 = __importDefault(require("./progress.repository"));
const AppError_1 = __importDefault(require("../../shared/errors/AppError"));
class ProgressService {
    async getMyProgress(userId) {
        return progress_repository_1.default.findProgressByUserId(userId);
    }
    async upsertProgress(userId, storyId, data) {
        return progress_repository_1.default.upsertProgress(userId, storyId, {
            ...data,
            timesPlayedIncrement: 1, // Registrar reproducción
        });
    }
    async markCompletedByStoryId(userId, storyId) {
        return progress_repository_1.default.upsertProgress(userId, storyId, {
            completed: true,
            timesPlayedIncrement: 1
        });
    }
    async updateSegment(userId, progressId, currentSegment) {
        const progress = await progress_repository_1.default.findProgressById(progressId);
        if (!progress)
            throw new AppError_1.default(404, 'Progreso no encontrado');
        if (progress.userId !== userId)
            throw new AppError_1.default(403, 'No tienes permiso para modificar este progreso');
        return progress_repository_1.default.updateProgress(progressId, {
            currentSegment,
            timesPlayedIncrement: 1
        });
    }
    async markCompleted(userId, progressId) {
        const progress = await progress_repository_1.default.findProgressById(progressId);
        if (!progress)
            throw new AppError_1.default(404, 'Progreso no encontrado');
        if (progress.userId !== userId)
            throw new AppError_1.default(403, 'No tienes permiso para modificar este progreso');
        return progress_repository_1.default.updateProgress(progressId, {
            completed: true,
            timesPlayedIncrement: 1
        });
    }
}
exports.default = new ProgressService();
//# sourceMappingURL=progress.service.js.map