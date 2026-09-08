import { Request, Response, NextFunction } from 'express';
declare class AdminRouteController {
    list(req: Request, res: Response, next: NextFunction): Promise<void>;
    getById(req: Request, res: Response, next: NextFunction): Promise<void>;
    create(req: Request, res: Response, next: NextFunction): Promise<void>;
    update(req: Request, res: Response, next: NextFunction): Promise<void>;
    delete(req: Request, res: Response, next: NextFunction): Promise<void>;
    addStory(req: Request, res: Response, next: NextFunction): Promise<void>;
    removeStory(req: Request, res: Response, next: NextFunction): Promise<void>;
    reorderStories(req: Request, res: Response, next: NextFunction): Promise<void>;
}
declare const _default: AdminRouteController;
export default _default;
//# sourceMappingURL=admin.route.controller.d.ts.map