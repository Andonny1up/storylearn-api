"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = __importDefault(require("../../config/env"));
const route_service_1 = __importDefault(require("./route.service"));
const getOptionalUserId = (req) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        if (!token)
            return undefined;
        try {
            const payload = jsonwebtoken_1.default.verify(token, env_1.default.JWT_SECRET);
            return payload.userId;
        }
        catch (error) {
            // Ignorar errores de token en rutas públicas
        }
    }
    return undefined;
};
class RouteController {
    async list(req, res, next) {
        try {
            const userId = getOptionalUserId(req);
            const routes = await route_service_1.default.listActiveRoutes(userId);
            res.status(200).json({
                status: 'success',
                routes,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getById(req, res, next) {
        try {
            const id = Number(req.params.id);
            const userId = getOptionalUserId(req);
            const route = await route_service_1.default.getRouteDetail(id, userId);
            res.status(200).json({
                status: 'success',
                route,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async enroll(req, res, next) {
        try {
            const pathId = Number(req.params.id);
            const userId = req.user.id;
            const result = await route_service_1.default.enrollUser(userId, pathId);
            res.status(200).json({
                status: 'success',
                ...result,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async unenroll(req, res, next) {
        try {
            const pathId = Number(req.params.id);
            const userId = req.user.id;
            const result = await route_service_1.default.unenrollUser(userId, pathId);
            res.status(200).json({
                status: 'success',
                ...result,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getMyRoutes(req, res, next) {
        try {
            const userId = req.user.id;
            const routes = await route_service_1.default.getMyEnrolledRoutes(userId);
            res.status(200).json({
                status: 'success',
                routes,
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.default = new RouteController();
//# sourceMappingURL=route.controller.js.map