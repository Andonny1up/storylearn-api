"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminGuard = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = __importDefault(require("../../config/env"));
const database_1 = require("../../config/database");
const AppError_1 = __importDefault(require("../errors/AppError"));
const adminGuard = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return next(new AppError_1.default(401, 'No autorizado. Token no proporcionado.'));
        }
        const token = authHeader.split(' ')[1];
        if (!token) {
            return next(new AppError_1.default(401, 'No autorizado. Token inválido.'));
        }
        let payload;
        try {
            payload = jsonwebtoken_1.default.verify(token, env_1.default.JWT_SECRET);
        }
        catch {
            return next(new AppError_1.default(401, 'No autorizado. Token expirado o inválido.'));
        }
        // Consultar el usuario en la base de datos para validar permisos reales y estado activo
        const user = await database_1.prisma.user.findUnique({
            where: { id: payload.userId },
            select: {
                id: true,
                email: true,
                isActive: true,
                isStaff: true,
                isSuperuser: true,
            },
        });
        if (!user || !user.isActive) {
            return next(new AppError_1.default(401, 'Usuario inactivo o no encontrado.'));
        }
        // Requiere ser staff o superusuario
        if (!user.isStaff && !user.isSuperuser) {
            return next(new AppError_1.default(403, 'Acceso denegado: se requieren permisos de administrador'));
        }
        req.user = {
            id: user.id,
            email: user.email,
            isStaff: user.isStaff,
            isSuperuser: user.isSuperuser,
        };
        next();
    }
    catch (error) {
        next(error);
    }
};
exports.adminGuard = adminGuard;
//# sourceMappingURL=adminGuard.js.map