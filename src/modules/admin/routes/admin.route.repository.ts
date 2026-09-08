import { prisma } from '../../../config/database';
import { LearningPath, LearningPathStory, Prisma } from '@prisma/client';

export interface RouteWithDetails extends LearningPath {
    stories: (LearningPathStory & {
        story: {
            id: number;
            title: string;
            description: string;
            level: string;
            durationSeconds: number;
            thumbnail: string | null;
            isLocked: boolean;
            isActive: boolean;
            category: { id: number; name: string; slug: string } | null;
        };
    })[];
    _count?: {
        stories?: number;
        enrollments?: number;
    };
}

class AdminRouteRepository {
    async findAll(): Promise<(LearningPath & { _count: { stories: number; enrollments: number } })[]> {
        return prisma.learningPath.findMany({
            include: {
                _count: {
                    select: {
                        stories: true,
                        enrollments: true,
                    },
                },
            },
            orderBy: { id: 'desc' },
        });
    }

    async findById(id: number): Promise<RouteWithDetails | null> {
        return prisma.learningPath.findUnique({
            where: { id },
            include: {
                stories: {
                    include: {
                        story: {
                            include: {
                                category: {
                                    select: { id: true, name: true, slug: true },
                                },
                            },
                        },
                    },
                    orderBy: { order: 'asc' },
                },
                _count: {
                    select: {
                        stories: true,
                        enrollments: true,
                    },
                },
            },
        });
    }

    async create(data: Prisma.LearningPathCreateInput): Promise<LearningPath> {
        return prisma.learningPath.create({ data });
    }

    async update(id: number, data: Prisma.LearningPathUpdateInput): Promise<LearningPath> {
        return prisma.learningPath.update({
            where: { id },
            data,
        });
    }

    async delete(id: number): Promise<LearningPath> {
        return prisma.learningPath.delete({
            where: { id },
        });
    }

    async findStoryInPath(pathId: number, storyId: number): Promise<LearningPathStory | null> {
        return prisma.learningPathStory.findUnique({
            where: {
                pathId_storyId: {
                    pathId,
                    storyId,
                },
            },
        });
    }

    async getMaxOrder(pathId: number): Promise<number> {
        const last = await prisma.learningPathStory.findFirst({
            where: { pathId },
            orderBy: { order: 'desc' },
            select: { order: true },
        });
        return last ? last.order : 0;
    }

    async addStoryToPath(pathId: number, storyId: number, order: number): Promise<LearningPathStory> {
        return prisma.learningPathStory.create({
            data: {
                pathId,
                storyId,
                order,
            },
            include: {
                story: true,
            },
        });
    }

    async removeStoryFromPath(pathId: number, storyId: number): Promise<LearningPathStory> {
        return prisma.learningPathStory.delete({
            where: {
                pathId_storyId: {
                    pathId,
                    storyId,
                },
            },
        });
    }

    async updateStoryOrder(pathId: number, storyId: number, newOrder: number): Promise<LearningPathStory> {
        return prisma.learningPathStory.update({
            where: {
                pathId_storyId: {
                    pathId,
                    storyId,
                },
            },
            data: {
                order: newOrder,
            },
        });
    }

    async reorderStories(pathId: number, items: { storyId: number; order: number }[]): Promise<void> {
        await prisma.$transaction(async (tx) => {
            // Asignar temporalmente un orden negativo para evitar colisiones con el constraint UNIQUE(path_id, order)
            for (let i = 0; i < items.length; i++) {
                const item = items[i];
                if (!item) continue;
                await tx.learningPathStory.update({
                    where: {
                        pathId_storyId: {
                            pathId,
                            storyId: item.storyId,
                        },
                    },
                    data: {
                        order: -(i + 1),
                    },
                });
            }

            // Asignar el orden final deseado
            for (const item of items) {
                await tx.learningPathStory.update({
                    where: {
                        pathId_storyId: {
                            pathId,
                            storyId: item.storyId,
                        },
                    },
                    data: {
                        order: item.order,
                    },
                });
            }
        });
    }
}

export default new AdminRouteRepository();
