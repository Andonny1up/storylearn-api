import storyRepository from './story.repository';
import { prisma } from '../../config/database';
import AppError from '../../shared/errors/AppError';
import { Story, StorySegment, Category, Avatar } from '@prisma/client';

class StoryService {
    async getCategories(): Promise<Category[]> {
        return storyRepository.findAllCategories();
    }

    async getCategoryBySlug(slug: string): Promise<Category> {
        const category = await storyRepository.findCategoryBySlug(slug);
        if (!category) throw new AppError(404, 'Categoría no encontrada');
        return category;
    }

    async getAvatars(): Promise<Avatar[]> {
        return storyRepository.findAllAvatars();
    }

    private async checkSubscription(userId?: number): Promise<boolean> {
        if (!userId) return false;
        const subscription = await prisma.subscription.findUnique({
            where: { userId },
        });
        if (!subscription || !subscription.isActive) return false;
        if (subscription.endDate && new Date(subscription.endDate) < new Date()) {
            return false;
        }
        return true;
    }

    async getStories(
        filters: { level?: string; categoryId?: number; isLocked?: boolean },
        userId?: number
    ) {
        const stories = await storyRepository.findStories(filters);
        const hasSub = await this.checkSubscription(userId);

        const progressList = userId
            ? await prisma.userProgress.findMany({ where: { userId } })
            : [];
        const completedStoryIds = new Set(
            progressList.filter((p) => p.completed).map((p) => p.storyId)
        );

        return stories.map((story) => {
            const canPlayAudio = !story.isLocked || hasSub;
            const isCompleted = userId ? completedStoryIds.has(story.id) : null;

            return {
                ...story,
                canPlayAudio,
                isCompleted,
            };
        });
    }

    async getStoryDetail(id: number, userId?: number) {
        const story = await storyRepository.findStoryById(id);
        if (!story) throw new AppError(404, 'Historia no encontrada');

        const hasSub = await this.checkSubscription(userId);
        const canPlayAudio = !story.isLocked || hasSub;

        const progress = userId
            ? await prisma.userProgress.findUnique({
                  where: { userId_storyId: { userId, storyId: id } },
              })
            : null;

        const isCompleted = progress ? progress.completed : false;

        const segments = story.segments.map((segment) => {
            const showAudio = !story.isLocked || (userId && hasSub);
            return {
                ...segment,
                audioFile: showAudio ? segment.audioFile : null,
            };
        });

        return {
            id: story.id,
            title: story.title,
            description: story.description,
            level: story.level,
            category: story.category,
            durationSeconds: story.durationSeconds,
            thumbnail: story.thumbnail,
            isLocked: story.isLocked,
            isActive: story.isActive,
            createdAt: story.createdAt,
            updatedAt: story.updatedAt,
            canPlayAudio,
            isCompleted,
            userProgress: progress,
            segments,
        };
    }
}

export default new StoryService();
