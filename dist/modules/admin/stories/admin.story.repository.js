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
}
exports.default = new AdminStoryRepository();
//# sourceMappingURL=admin.story.repository.js.map