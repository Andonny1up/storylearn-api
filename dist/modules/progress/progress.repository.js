"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProgressRepository = void 0;
const database_1 = require("../../config/database");
class ProgressRepository {
    async findProgress(userId, storyId) {
        return database_1.prisma.userProgress.findUnique({
            where: {
                userId_storyId: { userId, storyId }
            }
        });
    }
    async findProgressById(id) {
        return database_1.prisma.userProgress.findUnique({
            where: { id }
        });
    }
    async findProgressByUserId(userId) {
        return database_1.prisma.userProgress.findMany({
            where: { userId },
            include: {
                story: true
            }
        });
    }
    async upsertProgress(userId, storyId, data) {
        const existing = await this.findProgress(userId, storyId);
        if (existing) {
            const updateData = {};
            if (data.currentSegment !== undefined)
                updateData.currentSegment = data.currentSegment;
            if (data.completed !== undefined) {
                updateData.completed = data.completed;
                if (data.completed) {
                    updateData.completedAt = new Date();
                }
            }
            if (data.timesPlayedIncrement) {
                updateData.timesPlayed = { increment: data.timesPlayedIncrement };
            }
            return database_1.prisma.userProgress.update({
                where: { id: existing.id },
                data: updateData
            });
        }
        else {
            return database_1.prisma.userProgress.create({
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
    async updateProgress(id, data) {
        const updateData = {};
        if (data.currentSegment !== undefined)
            updateData.currentSegment = data.currentSegment;
        if (data.completed !== undefined) {
            updateData.completed = data.completed;
            if (data.completed) {
                updateData.completedAt = new Date();
            }
        }
        if (data.timesPlayedIncrement) {
            updateData.timesPlayed = { increment: data.timesPlayedIncrement };
        }
        return database_1.prisma.userProgress.update({
            where: { id },
            data: updateData
        });
    }
}
exports.ProgressRepository = ProgressRepository;
exports.default = new ProgressRepository();
//# sourceMappingURL=progress.repository.js.map