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
    private buildStoriesWhere(filters: { level?: string; categoryId?: number; isLocked?: boolean; search?: string }) {
        const whereClause: any = { isActive: true };

        if (filters.level) whereClause.level = filters.level;
        if (filters.categoryId) whereClause.categoryId = filters.categoryId;
        if (filters.isLocked !== undefined) whereClause.isLocked = filters.isLocked;
        if (filters.search && filters.search.trim()) {
            const q = filters.search.trim();
            whereClause.OR = [
                { title: { contains: q, mode: 'insensitive' } },
                { description: { contains: q, mode: 'insensitive' } },
            ];
        }
        return whereClause;
    }

    async countStories(filters: { level?: string; categoryId?: number; isLocked?: boolean; search?: string }): Promise<number> {
        return prisma.story.count({
            where: this.buildStoriesWhere(filters),
        });
    }

    async findStories(filters: {
        level?: string;
        categoryId?: number;
        isLocked?: boolean;
        search?: string;
        page?: number;
        limit?: number;
    }): Promise<(Story & { category: Category | null })[]> {
        const whereClause = this.buildStoriesWhere(filters);
        const queryOptions: any = {
            where: whereClause,
            include: {
                category: true,
            },
            orderBy: [
                { level: 'asc' },
                { isLocked: 'asc' },
                { createdAt: 'desc' },
            ],
        };

        if (filters.page && filters.limit) {
            queryOptions.skip = (filters.page - 1) * filters.limit;
            queryOptions.take = filters.limit;
        }

        return prisma.story.findMany(queryOptions) as any;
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

    async findFeedSegments(filters: { level?: string | undefined; onlyFree?: boolean | undefined }) {
        const storyWhere: any = { isActive: true };
        if (filters.level) storyWhere.level = filters.level;
        if (filters.onlyFree) storyWhere.isLocked = false;

        return prisma.storySegment.findMany({
            where: {
                order: { gt: 0 }, // Saltar audio 0 (título) para mostrar diálogos reales
                audioFile: { not: '' },
                story: storyWhere,
            },
            include: {
                avatar: true,
                story: {
                    include: {
                        category: true,
                    },
                },
            },
            take: 150,
        });
    }
}

export default new StoryRepository();
