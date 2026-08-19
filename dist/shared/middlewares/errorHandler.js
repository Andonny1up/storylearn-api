"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const AppError_1 = __importDefault(require("../errors/AppError"));
function errorHandler(error, req, res, next) {
    console.error(error);
    if (error instanceof AppError_1.default) {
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
exports.default = errorHandler;
//# sourceMappingURL=errorHandler.js.map