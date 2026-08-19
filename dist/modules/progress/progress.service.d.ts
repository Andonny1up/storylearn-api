import { UserProgress } from '@prisma/client';
declare class ProgressService {
    getMyProgress(userId: number): Promise<UserProgress[]>;
    upsertProgress(userId: number, storyId: number, data: {
        currentSegment?: number;
        completed?: boolean;
    }): Promise<UserProgress>;
    markCompletedByStoryId(userId: number, storyId: number): Promise<UserProgress>;
    updateSegment(userId: number, progressId: number, currentSegment: number): Promise<UserProgress>;
    markCompleted(userId: number, progressId: number): Promise<UserProgress>;
}
declare const _default: ProgressService;
export default _default;
//# sourceMappingURL=progress.service.d.ts.map