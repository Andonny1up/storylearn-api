import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authGuard';
export interface AdminAuthenticatedRequest extends AuthenticatedRequest {
    user?: {
        id: number;
        email: string;
        isStaff: boolean;
        isSuperuser: boolean;
    };
}
export declare const adminGuard: (req: AdminAuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=adminGuard.d.ts.map