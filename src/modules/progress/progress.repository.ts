import { prisma } from '../../config/database';
import { UserProgress } from '@prisma/client';
import AppError from '../../shared/errors/AppError';
import {
    calculateStoryXp,
    normalizeCefrBand,
    type CompletedByLevel,
} from '../../shared/utils/englishScore';

export class ProgressRepository {
    async findProgress(userId: number, storyId: number): Promise<UserProgress | null> {
        return prisma.userProgress.findUnique({
            where: {
                userId_storyId: { userId, storyId },
            },
        });
    }

    async findProgressById(id: number): Promise<UserProgress | null> {
        return prisma.userProgress.findUnique({
            where: { id },
        });
    }

    async findProgressByUserId(userId: number) {
        return prisma.userProgress.findMany({
            where: { userId },
            include: {
                story: true,
            },
            orderBy: { lastAccessed: 'desc' },
        });
    }

    async getLearningMetrics(userId: number): Promise<{
        completedByLevel: CompletedByLevel;
        listeningSeconds: number;
    }> {
        const records = await prisma.userProgress.findMany({
            where: { userId, completed: true },
            select: {
                timesCompleted: true,
                story: {
                    select: {
                        level: true,
                        durationSeconds: true,
                        segments: {
                            select: { durationSeconds: true },
                        },
                    },
                },
            },
        });

        const completedByLevel: CompletedByLevel = { A1: 0, A2: 0, B1: 0 };
        let listeningSeconds = 0;

        for (const rec of records) {
            const band = normalizeCefrBand(rec.story?.level);
            completedByLevel[band] += 1;

            // Usar durationSeconds de la historia, o sumar segmentos si durationSeconds = 0, o fallback conservador 120s (2 min)
            const segmentsSum = (rec.story?.segments || []).reduce(
                (acc, s) => acc + (s.durationSeconds || 0),
                0
            );
            const storyDuration =
                rec.story?.durationSeconds && rec.story.durationSeconds > 0
                    ? rec.story.durationSeconds
                    : segmentsSum > 0
                    ? segmentsSum
                    : 120;

            const completions = Math.max(1, rec.timesCompleted || 1);
            // Cada completado real suma duración de escucha (tope razonable de 5 repasos por historia para evitar farming)
            const effectiveRepeats = Math.min(completions, 5);
            listeningSeconds += storyDuration * effectiveRepeats;
        }

        return { completedByLevel, listeningSeconds };
    }

    async getUserXp(userId: number): Promise<number> {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { xp: true },
        });
        return user?.xp ?? 0;
    }

    async upsertProgress(
        userId: number,
        storyId: number,
        data: { currentSegment?: number; completed?: boolean; timesPlayedIncrement?: number }
    ): Promise<UserProgress> {
        const existing = await this.findProgress(userId, storyId);

        if (existing) {
            const updateData: any = {};
            if (data.currentSegment !== undefined) updateData.currentSegment = data.currentSegment;
            if (data.completed !== undefined) {
                updateData.completed = data.completed;
                if (data.completed) {
                    updateData.completedAt = new Date();
                }
            }
            if (data.timesPlayedIncrement) {
                updateData.timesPlayed = { increment: data.timesPlayedIncrement };
            }

            return prisma.userProgress.update({
                where: { id: existing.id },
                data: updateData,
            });
        } else {
            return prisma.userProgress.create({
                data: {
                    userId,
                    storyId,
                    currentSegment: data.currentSegment || 0,
                    completed: data.completed || false,
                    completedAt: data.completed ? new Date() : null,
                    timesPlayed: data.timesPlayedIncrement || 1,
                    timesCompleted: data.completed ? 1 : 0,
                },
            });
        }
    }

    async updateProgress(
        id: number,
        data: { currentSegment?: number; completed?: boolean; timesPlayedIncrement?: number }
    ): Promise<UserProgress> {
        const updateData: any = {};
        if (data.currentSegment !== undefined) updateData.currentSegment = data.currentSegment;
        if (data.completed !== undefined) {
            updateData.completed = data.completed;
            if (data.completed) {
                updateData.completedAt = new Date();
            }
        }
        if (data.timesPlayedIncrement) {
            updateData.timesPlayed = { increment: data.timesPlayedIncrement };
        }

        return prisma.userProgress.update({
            where: { id },
            data: updateData,
        });
    }

    /**
     * Completa una historia de forma atómica:
     * - Incrementa timesCompleted y timesPlayed
     * - Calcula XP (100% primera vez, 20% en repasos posteriores)
     * - Suma XP al usuario
     */
    async completeStoryWithXp(userId: number, storyId: number) {
        return prisma.$transaction(async (tx) => {
            const story = await tx.story.findUnique({
                where: { id: storyId },
                select: { id: true, level: true, title: true },
            });
            if (!story) {
                throw new AppError(404, 'Historia no encontrada');
            }

            const existing = await tx.userProgress.findUnique({
                where: { userId_storyId: { userId, storyId } },
            });

            const isFirstCompletion = !existing || !existing.completed;
            const xpEarned = calculateStoryXp(story.level, isFirstCompletion);

            const progress = existing
                ? await tx.userProgress.update({
                      where: { id: existing.id },
                      data: {
                          completed: true,
                          completedAt: new Date(),
                          timesPlayed: { increment: 1 },
                          timesCompleted: { increment: 1 },
                      },
                  })
                : await tx.userProgress.create({
                      data: {
                          userId,
                          storyId,
                          currentSegment: 0,
                          completed: true,
                          completedAt: new Date(),
                          timesPlayed: 1,
                          timesCompleted: 1,
                      },
                  });

            const updatedUser = await tx.user.update({
                where: { id: userId },
                data: { xp: { increment: xpEarned } },
                select: { xp: true },
            });

            return {
                progress,
                xpEarned,
                isFirstCompletion,
                totalXp: updatedUser.xp,
            };
        });
    }

    async incrementUserXp(userId: number, xpEarned: number): Promise<number> {
        if (xpEarned <= 0) {
            return this.getUserXp(userId);
        }
        const updated = await prisma.user.update({
            where: { id: userId },
            data: { xp: { increment: xpEarned } },
            select: { xp: true },
        });
        return updated.xp;
    }
}

export default new ProgressRepository();
