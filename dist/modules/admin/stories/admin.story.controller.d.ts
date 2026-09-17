import { Request, Response, NextFunction } from 'express';
declare class AdminStoryController {
    listStories(req: Request, res: Response, next: NextFunction): Promise<void>;
    getStory(req: Request, res: Response, next: NextFunction): Promise<void>;
    createStory(req: Request, res: Response, next: NextFunction): Promise<void>;
    updateStory(req: Request, res: Response, next: NextFunction): Promise<void>;
    deleteStory(req: Request, res: Response, next: NextFunction): Promise<void>;
    listSegments(req: Request, res: Response, next: NextFunction): Promise<void>;
    createSegment(req: Request, res: Response, next: NextFunction): Promise<void>;
    updateSegment(req: Request, res: Response, next: NextFunction): Promise<void>;
    deleteSegment(req: Request, res: Response, next: NextFunction): Promise<void>;
    searchSegments(req: Request, res: Response, next: NextFunction): Promise<void>;
}
declare const _default: AdminStoryController;
export default _default;
//# sourceMappingURL=admin.story.controller.d.ts.map