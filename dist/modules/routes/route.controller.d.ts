import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../shared/middlewares/authGuard';
declare class RouteController {
    list(req: Request, res: Response, next: NextFunction): Promise<void>;
    getById(req: Request, res: Response, next: NextFunction): Promise<void>;
    enroll(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    unenroll(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    getMyRoutes(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
}
declare const _default: RouteController;
export default _default;
//# sourceMappingURL=route.controller.d.ts.map