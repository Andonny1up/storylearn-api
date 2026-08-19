import { Request, Response, NextFunction } from 'express';
declare class StoryController {
    listCategories(req: Request, res: Response, next: NextFunction): Promise<void>;
    getCategory(req: Request, res: Response, next: NextFunction): Promise<void>;
    listAvatars(req: Request, res: Response, next: NextFunction): Promise<void>;
    listStories(req: Request, res: Response, next: NextFunction): Promise<void>;
    getStory(req: Request, res: Response, next: NextFunction): Promise<void>;
}
declare const _default: StoryController;
export default _default;
//# sourceMappingURL=story.controller.d.ts.map