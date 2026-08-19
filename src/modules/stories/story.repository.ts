import { prisma } from '../../config/database';
import { Category, Story, StorySegment, Avatar } from '@prisma/client';

export class StoryRepository {
    // CATEGORIES
    async findAllCategories(): Promise<Category[]> {
        return prisma.category.findMany({
            orderBy: { name: 'asc' }
        });
    }

    async findCategoryBySlug(slug: string): Promise<Category | null> {
        return prisma.category.findUnique({
            where: { slug }
        });
    }

    // AVATARS
    async findAllAvatars(): Promise<Avatar[]> {
        return prisma.avatar.findMany({
            orderBy: { name: 'asc' }
        });
    }

    // STORIES
    async findStories(filters: { level?: string; categoryId?: number; isLocked?: boolean }): Promise<(Story & { category: Category | null })[]> {
        const whereClause: any = { isActive: true };
        
        if (filters.level) whereClause.level = filters.level;
        if (filters.categoryId) whereClause.categoryId = filters.categoryId;
        if (filters.isLocked !== undefined) whereClause.isLocked = filters.isLocked;

        return prisma.story.findMany({
            where: whereClause,
            include: {
                category: true,
            },
            orderBy: [
                { level: 'asc' },
                { isLocked: 'asc' },
                { createdAt: 'desc' }
            ]
        });
    }

    async findStoryById(id: number): Promise<(Story & { category: Category | null; segments: (StorySegment & { avatar: Avatar | null })[] }) | null> {
        return prisma.story.findFirst({
            where: { id, isActive: true },
            include: {
                category: true,
                segments: {
                    include: {
                        avatar: true,
                    },
                    orderBy: { order: 'asc' }
                }
            }
        }) as any;
    }

    // SEGMENTS
    async findSegmentsByStoryId(storyId: number): Promise<StorySegment[]> {
        return prisma.storySegment.findMany({
            where: { storyId },
            include: {
                avatar: true,
            },
            orderBy: { order: 'asc' }
        }) as any;
    }

    async findSegmentById(id: number): Promise<StorySegment | null> {
        return prisma.storySegment.findUnique({
            where: { id },
            include: {
                story: true,
            }
        }) as any;
    }
}

export default new StoryRepository();
