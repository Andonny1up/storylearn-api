import { UserProgress } from '@prisma/client';
export declare class ProgressRepository {
    findProgress(userId: number, storyId: number): Promise<UserProgress | null>;
    findProgressById(id: number): Promise<UserProgress | null>;
    findProgressByUserId(userId: number): Promise<UserProgress[]>;
    upsertProgress(userId: number, storyId: number, data: {
        currentSegment?: number;
        completed?: boolean;
        timesPlayedIncrement?: number;
    }): Promise<UserProgress>;
    updateProgress(id: number, data: {
        currentSegment?: number;
        completed?: boolean;
        timesPlayedIncrement?: number;
    }): Promise<UserProgress>;
}
declare const _default: ProgressRepository;
export default _default;
//# sourceMappingURL=progress.repository.d.ts.map