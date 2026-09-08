import { LearningPath, UserLearningPath, UserProgress } from '@prisma/client';
declare class RouteRepository {
    findAllActive(): Promise<(LearningPath & {
        _count: {
            stories: number;
            enrollments: number;
        };
    })[]>;
    findById(id: number): Promise<({
        _count: {
            enrollments: number;
            stories: number;
        };
        stories: ({
            story: {
                category: {
                    id: number;
                    name: string;
                    slug: string;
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
            };
        } & {
            id: number;
            pathId: number;
            storyId: number;
            order: number;
            createdAt: Date;
        })[];
    } & {
        id: number;
        title: string;
        description: string;
        level: string;
        thumbnail: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }) | null>;
    findUserEnrollment(userId: number, pathId: number): Promise<UserLearningPath | null>;
    enrollUser(userId: number, pathId: number): Promise<UserLearningPath>;
    unenrollUser(userId: number, pathId: number): Promise<UserLearningPath>;
    findUserEnrolledPaths(userId: number): Promise<({
        path: {
            stories: ({
                story: {
                    description: string;
                    durationSeconds: number;
                    id: number;
                    isActive: boolean;
                    isLocked: boolean;
                    level: string;
                    thumbnail: string | null;
                    title: string;
                };
            } & {
                id: number;
                pathId: number;
                storyId: number;
                order: number;
                createdAt: Date;
            })[];
        } & {
            id: number;
            title: string;
            description: string;
            level: string;
            thumbnail: string | null;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        id: number;
        userId: number;
        pathId: number;
        enrolledAt: Date;
    })[]>;
    getUserProgressForStories(userId: number, storyIds: number[]): Promise<UserProgress[]>;
}
declare const _default: RouteRepository;
export default _default;
//# sourceMappingURL=route.repository.d.ts.map