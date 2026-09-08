interface CreateRouteDto {
    title: string;
    description?: string;
    level?: string;
    thumbnail?: string | null;
    isActive?: boolean;
}
interface UpdateRouteDto {
    title?: string;
    description?: string;
    level?: string;
    thumbnail?: string | null;
    isActive?: boolean;
}
declare class AdminRouteService {
    listRoutes(): Promise<{
        id: number;
        title: string;
        description: string;
        level: string;
        thumbnail: string | null;
        isActive: boolean;
        is_active: boolean;
        storiesCount: number;
        stories_count: number;
        enrolledCount: number;
        enrolled_count: number;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    getRouteById(id: number): Promise<{
        id: number;
        title: string;
        description: string;
        level: string;
        thumbnail: string | null;
        isActive: boolean;
        is_active: boolean;
        enrolledCount: number;
        enrolled_count: number;
        createdAt: Date;
        updatedAt: Date;
        stories: {
            id: number;
            order: number;
            storyId: number;
            story_id: number;
            story: {
                id: number;
                title: string;
                description: string;
                level: string;
                durationSeconds: number;
                duration_seconds: number;
                thumbnail: string | null;
                isLocked: boolean;
                is_locked: boolean;
                isActive: boolean;
                is_active: boolean;
                category: {
                    id: number;
                    name: string;
                    slug: string;
                } | null;
            } | null;
        }[];
    }>;
    createRoute(dto: CreateRouteDto): Promise<{
        id: number;
        title: string;
        description: string;
        level: string;
        thumbnail: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updateRoute(id: number, dto: UpdateRouteDto): Promise<{
        id: number;
        title: string;
        description: string;
        level: string;
        thumbnail: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    deleteRoute(id: number): Promise<{
        id: number;
        title: string;
        description: string;
        level: string;
        thumbnail: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    addStoryToRoute(pathId: number, data: {
        storyId: number;
        order?: number | undefined;
    }): Promise<{
        id: number;
        pathId: number;
        storyId: number;
        order: number;
        createdAt: Date;
    }>;
    removeStoryFromRoute(pathId: number, storyId: number): Promise<{
        id: number;
        pathId: number;
        storyId: number;
        order: number;
        createdAt: Date;
    }>;
    reorderStories(pathId: number, items: {
        storyId: number;
        order: number;
    }[]): Promise<{
        id: number;
        title: string;
        description: string;
        level: string;
        thumbnail: string | null;
        isActive: boolean;
        is_active: boolean;
        enrolledCount: number;
        enrolled_count: number;
        createdAt: Date;
        updatedAt: Date;
        stories: {
            id: number;
            order: number;
            storyId: number;
            story_id: number;
            story: {
                id: number;
                title: string;
                description: string;
                level: string;
                durationSeconds: number;
                duration_seconds: number;
                thumbnail: string | null;
                isLocked: boolean;
                is_locked: boolean;
                isActive: boolean;
                is_active: boolean;
                category: {
                    id: number;
                    name: string;
                    slug: string;
                } | null;
            } | null;
        }[];
    }>;
}
declare const _default: AdminRouteService;
export default _default;
//# sourceMappingURL=admin.route.service.d.ts.map