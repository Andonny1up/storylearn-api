import { prisma } from '../../config/database';
import { UserProgress } from '@prisma/client';

export class ProgressRepository {
    async findProgress(userId: number, storyId: number): Promise<UserProgress | null> {
        return prisma.userProgress.findUnique({
            where: {
                userId_storyId: { userId, storyId }
            }
        });
    }

    async findProgressById(id: number): Promise<UserProgress | null> {
        return prisma.userProgress.findUnique({
            where: { id }
        });
    }

    async findProgressByUserId(userId: number): Promise<UserProgress[]> {
        return prisma.userProgress.findMany({
            where: { userId },
            include: {
                story: true
            }
        });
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
                data: updateData
            });
        } else {
            return prisma.userProgress.create({
                data: {
                    userId,
                    storyId,
                    currentSegment: data.currentSegment || 0,
                    completed: data.completed || false,
                    completedAt: data.completed ? new Date() : null,
                    timesPlayed: data.timesPlayedIncrement || 1
                }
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
            data: updateData
        });
    }
}

export default new ProgressRepository();
