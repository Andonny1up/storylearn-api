"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const story_repository_1 = __importDefault(require("./story.repository"));
const database_1 = require("../../config/database");
const env_1 = __importDefault(require("../../config/env"));
const AppError_1 = __importDefault(require("../../shared/errors/AppError"));
class StoryService {
    buildFileUrl(path) {
        if (!path)
            return null;
        if (path.startsWith('http://') || path.startsWith('https://')) {
            return path;
        }
        const domain = env_1.default.AWS_CUSTOM_DOMAIN || process.env.AWS_S3_CUSTOM_DOMAIN;
        if (!domain)
            return path;
        const cleanDomain = domain.startsWith('http')
            ? domain.replace(/\/+$/, '')
            : `https://${domain.replace(/\/+$/, '')}`;
        const cleanPath = path.replace(/^\/+/, '');
        return `${cleanDomain}/${cleanPath}`;
    }
    async getCategories() {
        const categories = await story_repository_1.default.findAllCategories();
        return categories.map((cat) => ({
            ...cat,
            icon: this.buildFileUrl(cat.icon),
        }));
    }
    async getCategoryBySlug(slug) {
        const category = await story_repository_1.default.findCategoryBySlug(slug);
        if (!category)
            throw new AppError_1.default(404, 'Categoría no encontrada');
        return {
            ...category,
            icon: this.buildFileUrl(category.icon),
        };
    }
    async getAvatars() {
        return story_repository_1.default.findAllAvatars();
    }
    async checkSubscription(userId) {
        if (!userId)
            return false;
        const subscription = await database_1.prisma.subscription.findUnique({
            where: { userId },
        });
        if (!subscription || !subscription.isActive)
            return false;
        if (subscription.endDate && new Date(subscription.endDate) < new Date()) {
            return false;
        }
        return true;
    }
    async getStories(filters, userId) {
        const stories = await story_repository_1.default.findStories(filters);
        const hasSub = await this.checkSubscription(userId);
        const progressList = userId
            ? await database_1.prisma.userProgress.findMany({ where: { userId } })
            : [];
        const completedStoryIds = new Set(progressList.filter((p) => p.completed).map((p) => p.storyId));
        return stories.map((story) => {
            const canPlayAudio = !story.isLocked || hasSub;
            const isCompleted = userId ? completedStoryIds.has(story.id) : null;
            return {
                ...story,
                thumbnail: this.buildFileUrl(story.thumbnail),
                category: story.category
                    ? {
                        ...story.category,
                        icon: this.buildFileUrl(story.category.icon),
                    }
                    : null,
                canPlayAudio,
                can_play_audio: canPlayAudio,
                isCompleted,
                is_completed: isCompleted,
            };
        });
    }
    async getStoryDetail(id, userId) {
        const story = await story_repository_1.default.findStoryById(id);
        if (!story)
            throw new AppError_1.default(404, 'Historia no encontrada');
        const hasSub = await this.checkSubscription(userId);
        const canPlayAudio = !story.isLocked || hasSub;
        const progress = userId
            ? await database_1.prisma.userProgress.findUnique({
                where: { userId_storyId: { userId, storyId: id } },
            })
            : null;
        const isCompleted = progress ? progress.completed : false;
        const segments = story.segments.map((segment) => {
            const showAudio = !story.isLocked || (userId && hasSub);
            const fullAudioUrl = showAudio ? this.buildFileUrl(segment.audioFile) : null;
            return {
                ...segment,
                audioFile: fullAudioUrl,
                audio_file: fullAudioUrl, // compatibilidad con Django
            };
        });
        return {
            id: story.id,
            title: story.title,
            description: story.description,
            level: story.level,
            category: story.category
                ? {
                    ...story.category,
                    icon: this.buildFileUrl(story.category.icon),
                }
                : null,
            durationSeconds: story.durationSeconds,
            duration_seconds: story.durationSeconds,
            thumbnail: this.buildFileUrl(story.thumbnail),
            isLocked: story.isLocked,
            is_locked: story.isLocked,
            isActive: story.isActive,
            is_active: story.isActive,
            createdAt: story.createdAt,
            created_at: story.createdAt,
            canPlayAudio,
            can_play_audio: canPlayAudio,
            isCompleted,
            is_completed: isCompleted,
            userProgress: progress,
            user_progress: progress,
            segments,
        };
    }
}
exports.default = new StoryService();
//# sourceMappingURL=story.service.js.map