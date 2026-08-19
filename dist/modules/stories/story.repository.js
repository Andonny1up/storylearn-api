"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StoryRepository = void 0;
const database_1 = require("../../config/database");
class StoryRepository {
    // CATEGORIES
    async findAllCategories() {
        return database_1.prisma.category.findMany({
            orderBy: { name: 'asc' }
        });
    }
    async findCategoryBySlug(slug) {
        return database_1.prisma.category.findUnique({
            where: { slug }
        });
    }
    // AVATARS
    async findAllAvatars() {
        return database_1.prisma.avatar.findMany({
            orderBy: { name: 'asc' }
        });
    }
    // STORIES
    async findStories(filters) {
        const whereClause = { isActive: true };
        if (filters.level)
            whereClause.level = filters.level;
        if (filters.categoryId)
            whereClause.categoryId = filters.categoryId;
        if (filters.isLocked !== undefined)
            whereClause.isLocked = filters.isLocked;
        return database_1.prisma.story.findMany({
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
    async findStoryById(id) {
        return database_1.prisma.story.findFirst({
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
        });
    }
    // SEGMENTS
    async findSegmentsByStoryId(storyId) {
        return database_1.prisma.storySegment.findMany({
            where: { storyId },
            include: {
                avatar: true,
            },
            orderBy: { order: 'asc' }
        });
    }
    async findSegmentById(id) {
        return database_1.prisma.storySegment.findUnique({
            where: { id },
            include: {
                story: true,
            }
        });
    }
}
exports.StoryRepository = StoryRepository;
exports.default = new StoryRepository();
//# sourceMappingURL=story.repository.js.map