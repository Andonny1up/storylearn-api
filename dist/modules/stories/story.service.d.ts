import { Category, Avatar } from '@prisma/client';
declare class StoryService {
    private buildFileUrl;
    getCategories(): Promise<Category[]>;
    getCategoryBySlug(slug: string): Promise<Category>;
    getAvatars(): Promise<Avatar[]>;
    private checkSubscription;
    getStories(filters: {
        level?: string;
        categoryId?: number;
        isLocked?: boolean;
    }, userId?: number): Promise<{
        id: number;
        title: string;
        description: string;
        level: string;
        categoryId: number | null;
        durationSeconds: number;
        isLocked: boolean;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        thumbnail: string | null;
        category: {
            id: number;
            name: string;
            slug: string;
            description: string | null;
            createdAt: Date;
            icon: string | null;
        } | null;
        canPlayAudio: boolean;
        can_play_audio: boolean;
        isCompleted: boolean | null;
        is_completed: boolean | null;
    }[]>;
    getStoryDetail(id: number, userId?: number): Promise<{
        id: number;
        title: string;
        description: string;
        level: string;
        category: {
            id: number;
            name: string;
            slug: string;
            description: string | null;
            createdAt: Date;
            icon: string | null;
        } | null;
        durationSeconds: number;
        duration_seconds: number;
        thumbnail: string | null;
        isLocked: boolean;
        is_locked: boolean;
        isActive: boolean;
        is_active: boolean;
        createdAt: Date;
        created_at: Date;
        canPlayAudio: boolean;
        can_play_audio: boolean;
        isCompleted: boolean;
        is_completed: boolean;
        userProgress: {
            id: number;
            userId: number;
            storyId: number;
            currentSegment: number;
            completed: boolean;
            timesPlayed: number;
            startedAt: Date;
            completedAt: Date | null;
            lastAccessed: Date;
        } | null;
        user_progress: {
            id: number;
            userId: number;
            storyId: number;
            currentSegment: number;
            completed: boolean;
            timesPlayed: number;
            startedAt: Date;
            completedAt: Date | null;
            lastAccessed: Date;
        } | null;
        segments: {
            id: number;
            storyId: number;
            order: number;
            avatarId: number | null;
            position: string;
            englishText: string;
            spanishTranslation: string;
            durationSeconds: number;
            showEnglish: boolean;
            showTranslation: boolean;
            showAudioControls: boolean;
            createdAt: Date;
            avatar: Avatar | null;
            audioFile: string | null;
            audio_file: string | null;
        }[];
    }>;
}
declare const _default: StoryService;
export default _default;
//# sourceMappingURL=story.service.d.ts.map