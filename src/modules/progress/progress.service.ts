import progressRepository from './progress.repository';
import AppError from '../../shared/errors/AppError';
import { UserProgress } from '@prisma/client';

class ProgressService {
    async getMyProgress(userId: number): Promise<UserProgress[]> {
        return progressRepository.findProgressByUserId(userId);
    }

    async upsertProgress(
        userId: number,
        storyId: number,
        data: { currentSegment?: number; completed?: boolean }
    ): Promise<UserProgress> {
        return progressRepository.upsertProgress(userId, storyId, {
            ...data,
            timesPlayedIncrement: 1, // Registrar reproducción
        });
    }

    async markCompletedByStoryId(userId: number, storyId: number): Promise<UserProgress> {
        return progressRepository.upsertProgress(userId, storyId, {
            completed: true,
            timesPlayedIncrement: 1
        });
    }

    async updateSegment(userId: number, progressId: number, currentSegment: number): Promise<UserProgress> {
        const progress = await progressRepository.findProgressById(progressId);
        if (!progress) throw new AppError(404, 'Progreso no encontrado');
        if (progress.userId !== userId) throw new AppError(403, 'No tienes permiso para modificar este progreso');

        return progressRepository.updateProgress(progressId, {
            currentSegment,
            timesPlayedIncrement: 1
        });
    }

    async markCompleted(userId: number, progressId: number): Promise<UserProgress> {
        const progress = await progressRepository.findProgressById(progressId);
        if (!progress) throw new AppError(404, 'Progreso no encontrado');
        if (progress.userId !== userId) throw new AppError(403, 'No tienes permiso para modificar este progreso');

        return progressRepository.updateProgress(progressId, {
            completed: true,
            timesPlayedIncrement: 1
        });
    }
}

export default new ProgressService();
