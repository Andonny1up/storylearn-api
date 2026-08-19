
class AppError extends Error {
    statusCode: number;
    message: string;
    isOperational: boolean;

    constructor(statusCode: number, message: string, isOperational: boolean = true) {
        super(message);
        this.statusCode = statusCode;
        this.message = message;
        this.isOperational = isOperational;
    }
}

export default AppError;