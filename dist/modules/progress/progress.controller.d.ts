import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../shared/middlewares/authGuard';
declare class ProgressController {
    listProgress(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    upsertProgress(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    markCompletedByStoryId(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    updateSegment(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    markCompleted(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
}
declare const _default: ProgressController;
export default _default;
//# sourceMappingURL=progress.controller.d.ts.map