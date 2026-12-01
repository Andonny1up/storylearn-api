import progressRepository from './progress.repository';
import AppError from '../../shared/errors/AppError';
import { UserProgress } from '@prisma/client';
import {
    calculateEnglishRank,
    calculatePracticeGameXp,
    type EnglishRankSummary,
} from '../../shared/utils/englishScore';

class ProgressService {
    async getMyProgress(userId: number) {
        return progressRepository.findProgressByUserId(userId);
    }

    async getEnglishRankForUser(userId: number, knownXp?: number): Promise<EnglishRankSummary> {
        const [xp, metrics] = await Promise.all([
            knownXp !== undefined ? Promise.resolve(knownXp) : progressRepository.getUserXp(userId),
            progressRepository.getLearningMetrics(userId),
        ]);
        return calculateEnglishRank(xp, metrics.completedByLevel, metrics.listeningSeconds);
    }

    async upsertProgress(
        userId: number,
        storyId: number,
        data: { currentSegment?: number; completed?: boolean }
    ): Promise<UserProgress> {
        if (data.completed) {
            const result = await progressRepository.completeStoryWithXp(userId, storyId);
            return result.progress;
        }

        return progressRepository.upsertProgress(userId, storyId, {
            ...data,
            timesPlayedIncrement: 1,
        });
    }

    async markCompletedByStoryId(userId: number, storyId: number) {
        const result = await progressRepository.completeStoryWithXp(userId, storyId);
        const englishRank = await this.getEnglishRankForUser(userId, result.totalXp);
        return {
            ...result,
            englishRank,
        };
    }

    async updateSegment(userId: number, progressId: number, currentSegment: number): Promise<UserProgress> {
        const progress = await progressRepository.findProgressById(progressId);
        if (!progress) throw new AppError(404, 'Progreso no encontrado');
        if (progress.userId !== userId) throw new AppError(403, 'No tienes permiso para modificar este progreso');

        return progressRepository.updateProgress(progressId, {
            currentSegment,
            timesPlayedIncrement: 1,
        });
    }

    async markCompleted(userId: number, progressId: number) {
        const progress = await progressRepository.findProgressById(progressId);
        if (!progress) throw new AppError(404, 'Progreso no encontrado');
        if (progress.userId !== userId) throw new AppError(403, 'No tienes permiso para modificar este progreso');

        const result = await progressRepository.completeStoryWithXp(userId, progress.storyId);
        const englishRank = await this.getEnglishRankForUser(userId, result.totalXp);
        return {
            ...result,
            englishRank,
        };
    }

    async awardPracticeXp(userId: number, correctAnswers: number) {
        const xpEarned = calculatePracticeGameXp(correctAnswers);
        const totalXp = await progressRepository.incrementUserXp(userId, xpEarned);
        const englishRank = await this.getEnglishRankForUser(userId, totalXp);
        return {
            xpEarned,
            totalXp,
            englishRank,
        };
    }
}

export default new ProgressService();
