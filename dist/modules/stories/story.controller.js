"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = __importDefault(require("../../config/env"));
const story_service_1 = __importDefault(require("./story.service"));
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
            // Ignorar errores de verificación de token en rutas públicas
        }
    }
    return undefined;
};
class StoryController {
    async listCategories(req, res, next) {
        try {
            const categories = await story_service_1.default.getCategories();
            res.status(200).json({
                status: 'success',
                categories,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getCategory(req, res, next) {
        try {
            const { slug } = req.params;
            const category = await story_service_1.default.getCategoryBySlug(slug);
            res.status(200).json({
                status: 'success',
                category,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async listAvatars(req, res, next) {
        try {
            const avatars = await story_service_1.default.getAvatars();
            res.status(200).json({
                status: 'success',
                avatars,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async listStories(req, res, next) {
        try {
            const userId = getOptionalUserId(req);
            const { level, categoryId, isLocked } = req.query;
            const filters = {};
            if (level)
                filters.level = String(level);
            if (categoryId)
                filters.categoryId = Number(categoryId);
            if (isLocked !== undefined)
                filters.isLocked = isLocked === 'true';
            const stories = await story_service_1.default.getStories(filters, userId);
            res.status(200).json({
                status: 'success',
                stories,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getStory(req, res, next) {
        try {
            const userId = getOptionalUserId(req);
            const id = Number(req.params.id);
            const story = await story_service_1.default.getStoryDetail(id, userId);
            res.status(200).json({
                status: 'success',
                story,
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.default = new StoryController();
//# sourceMappingURL=story.controller.js.map