declare class RouteService {
    listActiveRoutes(userId?: number): Promise<{
        id: number;
        title: string;
        description: string;
        level: string;
        thumbnail: string | null;
        storiesCount: number;
        stories_count: number;
        enrolledCount: number;
        enrolled_count: number;
        isEnrolled: boolean;
        is_enrolled: boolean;
        createdAt: Date;
    }[]>;
    getRouteDetail(id: number, userId?: number): Promise<{
        id: number;
        title: string;
        description: string;
        level: string;
        thumbnail: string | null;
        isEnrolled: boolean;
        is_enrolled: boolean;
        totalStories: number;
        total_stories: number;
        completedStories: number;
        completed_stories: number;
        progressPercentage: number;
        progress_percentage: number;
        nextStory: any;
        next_story: any;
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
                category: {
                    id: number;
                    name: string;
                    slug: string;
                } | null;
            } | null;
            progress: {
                completed: boolean;
                currentSegment: number;
                current_segment: number;
                timesPlayed: number;
                times_played: number;
            };
        }[];
    }>;
    enrollUser(userId: number, pathId: number): Promise<{
        message: string;
        pathId: number;
        enrolledAt: Date;
    }>;
    unenrollUser(userId: number, pathId: number): Promise<{
        message: string;
    }>;
    getMyEnrolledRoutes(userId: number): Promise<{
        id: number;
        title: string;
        description: string;
        level: string;
        thumbnail: string | null;
        enrolledAt: Date;
        enrolled_at: Date;
        totalStories: number;
        total_stories: number;
        completedStories: number;
        completed_stories: number;
        progressPercentage: number;
        progress_percentage: number;
        isCompleted: boolean;
        is_completed: boolean;
        nextStory: any;
        next_story: any;
    }[]>;
}
declare const _default: RouteService;
export default _default;
//# sourceMappingURL=route.service.d.ts.map