declare class AdminStoryService {
    private buildFileUrl;
    private extractStorageKey;
    private resolveAudioFile;
    listStories(filters: {
        level?: string;
        categoryId?: number;
        isLocked?: boolean;
        isActive?: boolean;
        search?: string;
    }): Promise<{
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
        _count: {
            segments: number;
        };
    }[]>;
    getStoryById(id: number): Promise<{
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
            audioFile: string | null;
            audio_file: string | null;
            avatar: {
                id: number;
                name: string;
                description: string;
                voiceId: string | null;
                createdAt: Date;
            } | null;
        }[];
    }>;
    createStory(data: {
        title: string;
        description: string;
        level: string;
        categoryId?: number;
        thumbnail?: string;
        isLocked?: boolean;
        isActive?: boolean;
        durationSeconds?: number;
    }): Promise<{
        id: number;
        title: string;
        description: string;
        level: string;
        categoryId: number | null;
        durationSeconds: number;
        thumbnail: string | null;
        isLocked: boolean;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updateStory(id: number, data: {
        title?: string;
        description?: string;
        level?: string;
        categoryId?: number | null;
        thumbnail?: string | null;
        isLocked?: boolean;
        isActive?: boolean;
        durationSeconds?: number;
    }): Promise<{
        id: number;
        title: string;
        description: string;
        level: string;
        categoryId: number | null;
        durationSeconds: number;
        thumbnail: string | null;
        isLocked: boolean;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    deleteStory(id: number): Promise<{
        id: number;
        title: string;
        description: string;
        level: string;
        categoryId: number | null;
        durationSeconds: number;
        thumbnail: string | null;
        isLocked: boolean;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    listSegments(storyId: number): Promise<{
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
        avatar: any | null;
        audioFile: string | null;
        audio_file: string | null;
    }[]>;
    createSegment(storyId: number, data: {
        order?: number;
        avatarId?: number;
        position?: string;
        englishText: string;
        spanishTranslation: string;
        durationSeconds?: number;
        audioUrl?: string;
        audioFile?: string;
        showEnglish?: boolean;
        showTranslation?: boolean;
        showAudioControls?: boolean;
    }, file?: Express.Multer.File): Promise<{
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
        audioFile: string | null;
        audio_file: string | null;
    }>;
    updateSegment(storyId: number, segmentId: number, data: {
        order?: number;
        avatarId?: number | null;
        position?: string;
        englishText?: string;
        spanishTranslation?: string;
        durationSeconds?: number;
        audioUrl?: string;
        audioFile?: string;
        showEnglish?: boolean;
        showTranslation?: boolean;
        showAudioControls?: boolean;
    }, file?: Express.Multer.File): Promise<{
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
        audioFile: string | null;
        audio_file: string | null;
    }>;
    deleteSegment(storyId: number, segmentId: number): Promise<{
        success: boolean;
    }>;
    searchSegments(filters: {
        avatarId?: number;
        storyId?: number;
        search?: string;
        exactText?: string;
        limit?: number;
        page?: number;
    }): Promise<{
        total: number;
        page: number;
        limit: number;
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
            audioFile: string | null;
            audio_file: string | null;
            avatar: {
                id: number;
                name: string;
                description: string;
                voiceId: string | null;
                createdAt: Date;
            } | null;
            story: {
                id: number;
                level: string;
                title: string;
            };
        }[];
    }>;
}
declare const _default: AdminStoryService;
export default _default;
//# sourceMappingURL=admin.story.service.d.ts.map