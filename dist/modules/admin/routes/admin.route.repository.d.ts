import { LearningPath, LearningPathStory, Prisma } from '@prisma/client';
export interface RouteWithDetails extends LearningPath {
    stories: (LearningPathStory & {
        story: {
            id: number;
            title: string;
            description: string;
            level: string;
            durationSeconds: number;
            thumbnail: string | null;
            isLocked: boolean;
            isActive: boolean;
            category: {
                id: number;
                name: string;
                slug: string;
            } | null;
        };
    })[];
    _count?: {
        stories?: number;
        enrollments?: number;
    };
}
declare class AdminRouteRepository {
    findAll(): Promise<(LearningPath & {
        _count: {
            stories: number;
            enrollments: number;
        };
    })[]>;
    findById(id: number): Promise<RouteWithDetails | null>;
    create(data: Prisma.LearningPathCreateInput): Promise<LearningPath>;
    update(id: number, data: Prisma.LearningPathUpdateInput): Promise<LearningPath>;
    delete(id: number): Promise<LearningPath>;
    findStoryInPath(pathId: number, storyId: number): Promise<LearningPathStory | null>;
    getMaxOrder(pathId: number): Promise<number>;
    addStoryToPath(pathId: number, storyId: number, order: number): Promise<LearningPathStory>;
    removeStoryFromPath(pathId: number, storyId: number): Promise<LearningPathStory>;
    updateStoryOrder(pathId: number, storyId: number, newOrder: number): Promise<LearningPathStory>;
    reorderStories(pathId: number, items: {
        storyId: number;
        order: number;
    }[]): Promise<void>;
}
declare const _default: AdminRouteRepository;
export default _default;
//# sourceMappingURL=admin.route.repository.d.ts.map