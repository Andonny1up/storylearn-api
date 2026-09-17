import { Story, StorySegment, Prisma } from '@prisma/client';
declare class AdminStoryRepository {
    findAll(filters: {
        level?: string;
        categoryId?: number;
        isLocked?: boolean;
        isActive?: boolean;
        search?: string;
    }): Promise<({
        _count: {
            segments: number;
        };
        category: {
            id: number;
            name: string;
            slug: string;
            description: string | null;
            icon: string | null;
            createdAt: Date;
        } | null;
    } & {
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
    })[]>;
    findById(id: number): Promise<({
        category: {
            id: number;
            name: string;
            slug: string;
            description: string | null;
            icon: string | null;
            createdAt: Date;
        } | null;
        segments: ({
            avatar: {
                id: number;
                name: string;
                description: string;
                voiceId: string | null;
                createdAt: Date;
            } | null;
        } & {
            id: number;
            storyId: number;
            order: number;
            avatarId: number | null;
            position: string;
            englishText: string;
            spanishTranslation: string;
            audioFile: string;
            durationSeconds: number;
            showEnglish: boolean;
            showTranslation: boolean;
            showAudioControls: boolean;
            createdAt: Date;
        })[];
    } & {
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
    }) | null>;
    create(data: Prisma.StoryCreateInput): Promise<Story>;
    update(id: number, data: Prisma.StoryUpdateInput): Promise<Story>;
    delete(id: number): Promise<Story>;
    findSegmentsByStoryId(storyId: number): Promise<(StorySegment & {
        avatar: any | null;
    })[]>;
    findSegmentById(id: number): Promise<StorySegment | null>;
    getNextOrder(storyId: number): Promise<number>;
    createSegment(data: Prisma.StorySegmentCreateInput): Promise<StorySegment>;
    updateSegment(id: number, data: Prisma.StorySegmentUpdateInput): Promise<StorySegment>;
    deleteSegment(id: number): Promise<StorySegment>;
    recalculateStoryDuration(storyId: number): Promise<number>;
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
        segments: ({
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
        } & {
            id: number;
            storyId: number;
            order: number;
            avatarId: number | null;
            position: string;
            englishText: string;
            spanishTranslation: string;
            audioFile: string;
            durationSeconds: number;
            showEnglish: boolean;
            showTranslation: boolean;
            showAudioControls: boolean;
            createdAt: Date;
        })[];
    }>;
}
declare const _default: AdminStoryRepository;
export default _default;
//# sourceMappingURL=admin.story.repository.d.ts.map