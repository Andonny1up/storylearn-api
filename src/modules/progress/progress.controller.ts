import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../shared/middlewares/authGuard';
import progressService from './progress.service';

class ProgressController {
    async listProgress(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user!.id;
            const progress = await progressService.getMyProgress(userId);
            res.status(200).json({
                status: 'success',
                progress,
            });
        } catch (error) {
            next(error);
        }
    }

    async upsertProgress(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user!.id;
            const { story, current_segment, completed } = req.body;

            const progressData: { currentSegment?: number; completed?: boolean } = {};
            if (current_segment !== undefined) progressData.currentSegment = Number(current_segment);
            if (completed !== undefined) progressData.completed = Boolean(completed);

            const progress = await progressService.upsertProgress(userId, Number(story), progressData);

            res.status(200).json({
                status: 'success',
                progress,
            });
        } catch (error) {
            next(error);
        }
    }

    async markCompletedByStoryId(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user!.id;
            const { story_id } = req.body;

            const progress = await progressService.markCompletedByStoryId(userId, Number(story_id));
            res.status(200).json({
                status: 'success',
                progress,
            });
        } catch (error) {
            next(error);
        }
    }

    async updateSegment(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user!.id;
            const progressId = Number(req.params.id);
            const { current_segment } = req.body;

            const progress = await progressService.updateSegment(userId, progressId, Number(current_segment));
            res.status(200).json({
                status: 'success',
                progress,
            });
        } catch (error) {
            next(error);
        }
    }

    async markCompleted(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user!.id;
            const progressId = Number(req.params.id);

            const progress = await progressService.markCompleted(userId, progressId);
            res.status(200).json({
                status: 'success',
                progress,
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new ProgressController();
