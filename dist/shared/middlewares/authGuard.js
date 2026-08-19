"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authGuard = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = __importDefault(require("../../config/env"));
const AppError_1 = __importDefault(require("../errors/AppError"));
const authGuard = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new AppError_1.default(401, 'No autorizado. Token no proporcionado.'));
    }
    const token = authHeader.split(' ')[1];
    if (!token) {
        return next(new AppError_1.default(401, 'No autorizado. Token inválido.'));
    }
    try {
        const payload = jsonwebtoken_1.default.verify(token, env_1.default.JWT_SECRET);
        req.user = {
            id: payload.userId,
            email: payload.email,
        };
        next();
    }
    catch (error) {
        return next(new AppError_1.default(401, 'No autorizado. Token expirado o inválido.'));
    }
};
exports.authGuard = authGuard;
//# sourceMappingURL=authGuard.js.map