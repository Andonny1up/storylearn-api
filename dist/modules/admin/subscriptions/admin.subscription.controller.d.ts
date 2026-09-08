import { Request, Response, NextFunction } from 'express';
declare class AdminSubscriptionController {
    listPlans(req: Request, res: Response, next: NextFunction): Promise<void>;
    getPlan(req: Request, res: Response, next: NextFunction): Promise<void>;
    createPlan(req: Request, res: Response, next: NextFunction): Promise<void>;
    updatePlan(req: Request, res: Response, next: NextFunction): Promise<void>;
    deletePlan(req: Request, res: Response, next: NextFunction): Promise<void>;
    listSubscriptions(req: Request, res: Response, next: NextFunction): Promise<void>;
    assignSubscription(req: Request, res: Response, next: NextFunction): Promise<void>;
    updateSubscription(req: Request, res: Response, next: NextFunction): Promise<void>;
}
declare const _default: AdminSubscriptionController;
export default _default;
//# sourceMappingURL=admin.subscription.controller.d.ts.map