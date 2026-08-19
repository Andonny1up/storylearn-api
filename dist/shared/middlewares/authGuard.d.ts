import { Request, Response, NextFunction } from 'express';
export interface AuthenticatedRequest extends Request {
    user?: {
        id: number;
        email: string;
    };
}
export declare const authGuard: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
//# sourceMappingURL=authGuard.d.ts.map