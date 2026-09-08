import { Request, Response, NextFunction } from 'express';
declare class AdminCategoryController {
    list(req: Request, res: Response, next: NextFunction): Promise<void>;
    getById(req: Request, res: Response, next: NextFunction): Promise<void>;
    create(req: Request, res: Response, next: NextFunction): Promise<void>;
    update(req: Request, res: Response, next: NextFunction): Promise<void>;
    delete(req: Request, res: Response, next: NextFunction): Promise<void>;
}
declare const _default: AdminCategoryController;
export default _default;
//# sourceMappingURL=admin.category.controller.d.ts.map