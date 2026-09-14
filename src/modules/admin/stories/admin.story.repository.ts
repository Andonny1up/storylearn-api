import { prisma } from '../../../config/database';
import { Story, StorySegment, Prisma } from '@prisma/client';

class AdminStoryRepository {
    async findAll(filters: { level?: string; categoryId?: number; isLocked?: boolean; isActive?: boolean; search?: string }) {
        const whereClause: Prisma.StoryWhereInput = {};

        if (filters.level) whereClause.level = filters.level;
        if (filters.categoryId) whereClause.categoryId = filters.categoryId;
        if (filters.isLocked !== undefined) whereClause.isLocked = filters.isLocked;
        if (filters.isActive !== undefined) whereClause.isActive = filters.isActive;

        if (filters.search) {
            whereClause.OR = [
                { title: { contains: filters.search, mode: 'insensitive' } },
                { description: { contains: filters.search, mode: 'insensitive' } },
            ];
        }

        return prisma.story.findMany({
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

    async findById(id: number) {
        return prisma.story.findUnique({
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

    async create(data: Prisma.StoryCreateInput): Promise<Story> {
        return prisma.story.create({
            data,
            include: {
                category: true,
            },
        });
    }

    async update(id: number, data: Prisma.StoryUpdateInput): Promise<Story> {
        return prisma.story.update({
            where: { id },
            data,
            include: {
                category: true,
            },
        });
    }

    async delete(id: number): Promise<Story> {
        return prisma.story.delete({
            where: { id },
        });
    }

    // --- SEGMENTOS ---

    async findSegmentsByStoryId(storyId: number): Promise<(StorySegment & { avatar: any | null })[]> {
        return prisma.storySegment.findMany({
            where: { storyId },
            include: {
                avatar: true,
            },
            orderBy: { order: 'asc' },
        });
    }

    async findSegmentById(id: number): Promise<StorySegment | null> {
        return prisma.storySegment.findUnique({
            where: { id },
            include: {
                avatar: true,
            },
        });
    }

    async getNextOrder(storyId: number): Promise<number> {
        const lastSegment = await prisma.storySegment.findFirst({
            where: { storyId },
            orderBy: { order: 'desc' },
            select: { order: true },
        });
        return lastSegment ? lastSegment.order + 1 : 0;
    }

    async createSegment(data: Prisma.StorySegmentCreateInput): Promise<StorySegment> {
        return prisma.storySegment.create({
            data,
            include: {
                avatar: true,
            },
        });
    }

    async updateSegment(id: number, data: Prisma.StorySegmentUpdateInput): Promise<StorySegment> {
        return prisma.storySegment.update({
            where: { id },
            data,
            include: {
                avatar: true,
            },
        });
    }

    async deleteSegment(id: number): Promise<StorySegment> {
        return prisma.storySegment.delete({
            where: { id },
        });
    }

    async recalculateStoryDuration(storyId: number): Promise<number> {
        const segments = await prisma.storySegment.findMany({
            where: { storyId },
            select: { durationSeconds: true },
        });
        const totalDuration = segments.reduce((acc, seg) => acc + (seg.durationSeconds || 0), 0);

        await prisma.story.update({
            where: { id: storyId },
            data: { durationSeconds: totalDuration },
        });

        return totalDuration;
    }
}

export default new AdminStoryRepository();
