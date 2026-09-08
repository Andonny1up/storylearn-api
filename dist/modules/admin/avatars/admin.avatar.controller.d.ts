import { Request, Response, NextFunction } from 'express';
declare class AdminAvatarController {
    list(req: Request, res: Response, next: NextFunction): Promise<void>;
    getById(req: Request, res: Response, next: NextFunction): Promise<void>;
    create(req: Request, res: Response, next: NextFunction): Promise<void>;
    update(req: Request, res: Response, next: NextFunction): Promise<void>;
    delete(req: Request, res: Response, next: NextFunction): Promise<void>;
}
declare const _default: AdminAvatarController;
export default _default;
//# sourceMappingURL=admin.avatar.controller.d.ts.map