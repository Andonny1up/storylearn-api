"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../../../config/database");
class AdminStoryRepository {
    async findAll(filters) {
        const whereClause = {};
        if (filters.level)
            whereClause.level = filters.level;
        if (filters.categoryId)
            whereClause.categoryId = filters.categoryId;
        if (filters.isLocked !== undefined)
            whereClause.isLocked = filters.isLocked;
        if (filters.isActive !== undefined)
            whereClause.isActive = filters.isActive;
        if (filters.search) {
            whereClause.OR = [
                { title: { contains: filters.search, mode: 'insensitive' } },
                { description: { contains: filters.search, mode: 'insensitive' } },
            ];
        }
        return database_1.prisma.story.findMany({
            where: whereClause,
            include: {
                category: true,
                _count: {
                    select: { segments: true },
                },
            },
            orderBy: [
                { level: 'asc' },
                { createdAt: 'desc' },
            ],
        });
    }
    async findById(id) {
        return database_1.prisma.story.findUnique({
            where: { id },
            include: {
                category: true,
                segments: {
                    include: {
                        avatar: true,
                    },
                    orderBy: { order: 'asc' },
                },
            },
        });
    }
    async create(data) {
        return database_1.prisma.story.create({
            data,
            include: {
                category: true,
            },
        });
    }
    async update(id, data) {
        return database_1.prisma.story.update({
            where: { id },
            data,
            include: {
                category: true,
            },
        });
    }
    async delete(id) {
        return database_1.prisma.story.delete({
            where: { id },
        });
    }
    // --- SEGMENTOS ---
    async findSegmentsByStoryId(storyId) {
        return database_1.prisma.storySegment.findMany({
            where: { storyId },
            include: {
                avatar: true,
            },
            orderBy: { order: 'asc' },
        });
    }
    async findSegmentById(id) {
        return database_1.prisma.storySegment.findUnique({
            where: { id },
            include: {
                avatar: true,
            },
        });
    }
    async getNextOrder(storyId) {
        const lastSegment = await database_1.prisma.storySegment.findFirst({
            where: { storyId },
            orderBy: { order: 'desc' },
            select: { order: true },
        });
        return lastSegment ? lastSegment.order + 1 : 0;
    }
    async createSegment(data) {
        return database_1.prisma.storySegment.create({
            data,
            include: {
                avatar: true,
            },
        });
    }
    async updateSegment(id, data) {
        return database_1.prisma.storySegment.update({
            where: { id },
            data,
            include: {
                avatar: true,
            },
        });
    }
    async deleteSegment(id) {
        return database_1.prisma.storySegment.delete({
            where: { id },
        });
    }
    async recalculateStoryDuration(storyId) {
        const segments = await database_1.prisma.storySegment.findMany({
            where: { storyId },
            select: { durationSeconds: true },
        });
        const totalDuration = segments.reduce((acc, seg) => acc + (seg.durationSeconds || 0), 0);
        await database_1.prisma.story.update({
            where: { id: storyId },
            data: { durationSeconds: totalDuration },
        });
        return totalDuration;
    }
    async searchSegments(filters) {
        const whereClause = {};
        if (filters.avatarId) {
            whereClause.avatarId = filters.avatarId;
        }
        if (filters.storyId) {
            whereClause.storyId = filters.storyId;
        }
        if (filters.exactText) {
            whereClause.englishText = {
                equals: filters.exactText,
                mode: 'insensitive',
            };
        }
        else if (filters.search) {
            whereClause.OR = [
                { englishText: { contains: filters.search, mode: 'insensitive' } },
                { spanishTranslation: { contains: filters.search, mode: 'insensitive' } },
            ];
        }
        const limit = filters.limit && filters.limit > 0 ? filters.limit : 50;
        const page = filters.page && filters.page > 0 ? filters.page : 1;
        const skip = (page - 1) * limit;
        const [total, segments] = await Promise.all([
            database_1.prisma.storySegment.count({ where: whereClause }),
            database_1.prisma.storySegment.findMany({
                where: whereClause,
                include: {
                    avatar: true,
                    story: {
                        select: {
                            id: true,
                            title: true,
                            level: true,
                        },
                    },
                },
                take: limit,
                skip,
                orderBy: { id: 'desc' },
            }),
        ]);
        return { total, page, limit, segments };
    }
}
exports.default = new AdminStoryRepository();
//# sourceMappingURL=admin.story.repository.js.map