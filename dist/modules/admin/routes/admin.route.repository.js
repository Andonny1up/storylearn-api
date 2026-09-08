"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../../../config/database");
class AdminRouteRepository {
    async findAll() {
        return database_1.prisma.learningPath.findMany({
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
    async create(data) {
        return database_1.prisma.learningPath.create({ data });
    }
    async update(id, data) {
        return database_1.prisma.learningPath.update({
            where: { id },
            data,
        });
    }
    async delete(id) {
        return database_1.prisma.learningPath.delete({
            where: { id },
        });
    }
    async findStoryInPath(pathId, storyId) {
        return database_1.prisma.learningPathStory.findUnique({
            where: {
                pathId_storyId: {
                    pathId,
                    storyId,
                },
            },
        });
    }
    async getMaxOrder(pathId) {
        const last = await database_1.prisma.learningPathStory.findFirst({
            where: { pathId },
            orderBy: { order: 'desc' },
            select: { order: true },
        });
        return last ? last.order : 0;
    }
    async addStoryToPath(pathId, storyId, order) {
        return database_1.prisma.learningPathStory.create({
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
    async removeStoryFromPath(pathId, storyId) {
        return database_1.prisma.learningPathStory.delete({
            where: {
                pathId_storyId: {
                    pathId,
                    storyId,
                },
            },
        });
    }
    async updateStoryOrder(pathId, storyId, newOrder) {
        return database_1.prisma.learningPathStory.update({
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
    async reorderStories(pathId, items) {
        await database_1.prisma.$transaction(async (tx) => {
            // Asignar temporalmente un orden negativo para evitar colisiones con el constraint UNIQUE(path_id, order)
            for (let i = 0; i < items.length; i++) {
                const item = items[i];
                if (!item)
                    continue;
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
exports.default = new AdminRouteRepository();
//# sourceMappingURL=admin.route.repository.js.map