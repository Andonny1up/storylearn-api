import { Category, Story, StorySegment, Avatar } from '@prisma/client';
export declare class StoryRepository {
    findAllCategories(): Promise<Category[]>;
    findCategoryBySlug(slug: string): Promise<Category | null>;
    findAllAvatars(): Promise<Avatar[]>;
    findStories(filters: {
        level?: string;
        categoryId?: number;
        isLocked?: boolean;
    }): Promise<(Story & {
        category: Category | null;
    })[]>;
    findStoryById(id: number): Promise<(Story & {
        category: Category | null;
        segments: (StorySegment & {
            avatar: Avatar | null;
        })[];
    }) | null>;
    findSegmentsByStoryId(storyId: number): Promise<StorySegment[]>;
    findSegmentById(id: number): Promise<StorySegment | null>;
}
declare const _default: StoryRepository;
export default _default;
//# sourceMappingURL=story.repository.d.ts.map