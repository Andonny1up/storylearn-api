import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../shared/middlewares/authGuard';
declare class SubscriptionController {
    listPlans(req: Request, res: Response, next: NextFunction): Promise<void>;
    getMySubscription(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    createSubscription(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    renew(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    cancel(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
}
declare const _default: SubscriptionController;
export default _default;
//# sourceMappingURL=subscription.controller.d.ts.map