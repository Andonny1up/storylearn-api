"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../../config/database");
class RouteRepository {
    async findAllActive() {
        return database_1.prisma.learningPath.findMany({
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
    async findById(id) {
        return database_1.prisma.learningPath.findUnique({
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
    async findUserEnrollment(userId, pathId) {
        return database_1.prisma.userLearningPath.findUnique({
            where: {
                userId_pathId: {
                    userId,
                    pathId,
                },
            },
        });
    }
    async enrollUser(userId, pathId) {
        return database_1.prisma.userLearningPath.create({
            data: {
                userId,
                pathId,
            },
        });
    }
    async unenrollUser(userId, pathId) {
        return database_1.prisma.userLearningPath.delete({
            where: {
                userId_pathId: {
                    userId,
                    pathId,
                },
            },
        });
    }
    async findUserEnrolledPaths(userId) {
        return database_1.prisma.userLearningPath.findMany({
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
    async getUserProgressForStories(userId, storyIds) {
        if (storyIds.length === 0)
            return [];
        return database_1.prisma.userProgress.findMany({
            where: {
                userId,
                storyId: {
                    in: storyIds,
                },
            },
        });
    }
}
exports.default = new RouteRepository();
//# sourceMappingURL=route.repository.js.map