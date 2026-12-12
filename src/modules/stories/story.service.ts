import storyRepository from './story.repository';
import { prisma } from '../../config/database';
import envs from '../../config/env';
import AppError from '../../shared/errors/AppError';
import { evaluateProAccess } from '../../shared/utils/proAccess';
import { Story, StorySegment, Category, Avatar } from '@prisma/client';

class StoryService {
    private buildFileUrl(path: string | null | undefined): string | null {
        if (!path) return null;
        if (path.startsWith('http://') || path.startsWith('https://')) {
            return path;
        }
        const domain = envs.AWS_CUSTOM_DOMAIN || process.env.AWS_S3_CUSTOM_DOMAIN;
        if (!domain) return path;

        const cleanDomain = domain.startsWith('http')
            ? domain.replace(/\/+$/, '')
            : `https://${domain.replace(/\/+$/, '')}`;
        const cleanPath = path.replace(/^\/+/, '');

        return `${cleanDomain}/${cleanPath}`;
    }

    async getCategories(): Promise<Category[]> {
        const categories = await storyRepository.findAllCategories();
        return categories.map((cat) => ({
            ...cat,
            icon: this.buildFileUrl(cat.icon),
        }));
    }

    async getCategoryBySlug(slug: string): Promise<Category> {
        const category = await storyRepository.findCategoryBySlug(slug);
        if (!category) throw new AppError(404, 'Categoría no encontrada');
        return {
            ...category,
            icon: this.buildFileUrl(category.icon),
        };
    }

    async getAvatars(): Promise<Avatar[]> {
        return storyRepository.findAllAvatars();
    }

    private async checkSubscription(userId?: number): Promise<boolean> {
        if (!userId) return false;
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                isStaff: true,
                isSuperuser: true,
                subscription: {
                    include: { plan: true },
                },
            },
        });
        if (!user) return false;
        return evaluateProAccess(user, user.subscription).isPro;
    }

    async getStories(
        filters: {
            level?: string;
            categoryId?: number;
            isLocked?: boolean;
            search?: string;
            page?: number;
            limit?: number;
        },
        userId?: number
    ) {
        const [stories, total] = await Promise.all([
            storyRepository.findStories(filters),
            storyRepository.countStories(filters),
        ]);
        const hasSub = await this.checkSubscription(userId);

        const progressList = userId
            ? await prisma.userProgress.findMany({ where: { userId } })
            : [];
        const completedStoryIds = new Set(
            progressList.filter((p) => p.completed).map((p) => p.storyId)
        );

        const formattedStories = stories.map((story) => {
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

        const page = filters.page || 1;
        const limit = filters.limit || total || formattedStories.length;
        const totalPages = limit > 0 ? Math.ceil(total / limit) : 1;

        return {
            stories: formattedStories,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasMore: Boolean(filters.page && filters.limit && page < totalPages),
            },
        };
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

    async getAudioFeed(
        filters: { level?: string; limit?: number },
        userId?: number
    ) {
        const hasSub = await this.checkSubscription(userId);
        const limit = Math.min(30, Math.max(1, filters.limit || 12));

        // Si tiene suscripción activa, puede ver clips de todas las historias; si no, de las gratuitas
        let segments = await storyRepository.findFeedSegments({
            level: filters.level,
            onlyFree: !hasSub,
        });

        // Fallback demo: si aún no hay suficientes historias gratuitas en ese nivel, traer muestra pública
        if (segments.length === 0 && !hasSub) {
            segments = await storyRepository.findFeedSegments({
                level: filters.level,
                onlyFree: false,
            });
        }

        // Barajar aleatoriamente (Fisher-Yates)
        const shuffled = [...segments];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const temp = shuffled[i]!;
            shuffled[i] = shuffled[j]!;
            shuffled[j] = temp;
        }

        return shuffled.slice(0, limit).map((seg) => ({
            id: seg.id,
            englishText: seg.englishText,
            spanishTranslation: seg.spanishTranslation,
            audioUrl: this.buildFileUrl(seg.audioFile),
            durationSeconds: seg.durationSeconds,
            avatar: seg.avatar?.name || 'bob',
            position: seg.position,
            storyId: seg.storyId,
            storyTitle: seg.story.title,
            level: seg.story.level,
            categoryName: seg.story.category?.name || null,
            isLockedStory: seg.story.isLocked && !hasSub,
        }));
    }
}

export default new StoryService();
