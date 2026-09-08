import { prisma } from '../../config/database';
import { LearningPath, UserLearningPath, UserProgress } from '@prisma/client';

class RouteRepository {
    async findAllActive(): Promise<(LearningPath & { _count: { stories: number; enrollments: number } })[]> {
        return prisma.learningPath.findMany({
            where: { isActive: true },
            include: {
                _count: {
                    select: {
                        stories: true,
                        enrollments: true,
                    },
                },
            },
            orderBy: { id: 'asc' },
        });
    }

    async findById(id: number) {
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

    async findUserEnrollment(userId: number, pathId: number): Promise<UserLearningPath | null> {
        return prisma.userLearningPath.findUnique({
            where: {
                userId_pathId: {
                    userId,
                    pathId,
                },
            },
        });
    }

    async enrollUser(userId: number, pathId: number): Promise<UserLearningPath> {
        return prisma.userLearningPath.create({
            data: {
                userId,
                pathId,
            },
        });
    }

    async unenrollUser(userId: number, pathId: number): Promise<UserLearningPath> {
        return prisma.userLearningPath.delete({
            where: {
                userId_pathId: {
                    userId,
                    pathId,
                },
            },
        });
    }

    async findUserEnrolledPaths(userId: number) {
        return prisma.userLearningPath.findMany({
            where: { userId },
            include: {
                path: {
                    include: {
                        stories: {
                            include: {
                                story: {
                                    select: {
                                        id: true,
                                        title: true,
                                        description: true,
                                        level: true,
                                        durationSeconds: true,
                                        thumbnail: true,
                                        isLocked: true,
                                        isActive: true,
                                    },
                                },
                            },
                            orderBy: { order: 'asc' },
                        },
                    },
                },
            },
            orderBy: { enrolledAt: 'desc' },
        });
    }

    async getUserProgressForStories(userId: number, storyIds: number[]): Promise<UserProgress[]> {
        if (storyIds.length === 0) return [];
        return prisma.userProgress.findMany({
            where: {
                userId,
                storyId: {
                    in: storyIds,
                },
            },
        });
    }
}

export default new RouteRepository();
