import type { NextFunction, Request, Response } from 'express';
import AppError from '../errors/AppError';

function errorHandler(error: AppError, req: Request, res: Response, next: NextFunction) {
    console.error(error);
    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            message: error.message,
        });
        return;
    }
    res.status(500).json({
        message: 'Internal server error',
    });
    return;
}

export default errorHandler