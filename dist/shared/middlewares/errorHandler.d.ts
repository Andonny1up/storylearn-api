import type { NextFunction, Request, Response } from 'express';
import AppError from '../errors/AppError';
declare function errorHandler(error: AppError, req: Request, res: Response, next: NextFunction): void;
export default errorHandler;
//# sourceMappingURL=errorHandler.d.ts.map