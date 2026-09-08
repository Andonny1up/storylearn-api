"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const admin_route_service_1 = __importDefault(require("./admin.route.service"));
class AdminRouteController {
    async list(req, res, next) {
        try {
            const routes = await admin_route_service_1.default.listRoutes();
            res.status(200).json({ status: 'success', routes });
        }
        catch (error) {
            next(error);
        }
    }
    async getById(req, res, next) {
        try {
            const id = Number(req.params.id);
            const route = await admin_route_service_1.default.getRouteById(id);
            res.status(200).json({ status: 'success', route });
        }
        catch (error) {
            next(error);
        }
    }
    async create(req, res, next) {
        try {
            const { title, description, level, thumbnail, isActive, is_active } = req.body;
            const route = await admin_route_service_1.default.createRoute({
                title,
                description,
                level,
                thumbnail,
                isActive: isActive !== undefined ? isActive : is_active,
            });
            res.status(201).json({ status: 'success', route });
        }
        catch (error) {
            next(error);
        }
    }
    async update(req, res, next) {
        try {
            const id = Number(req.params.id);
            const { title, description, level, thumbnail, isActive, is_active } = req.body;
            const route = await admin_route_service_1.default.updateRoute(id, {
                title,
                description,
                level,
                thumbnail,
                isActive: isActive !== undefined ? isActive : is_active,
            });
            res.status(200).json({ status: 'success', route });
        }
        catch (error) {
            next(error);
        }
    }
    async delete(req, res, next) {
        try {
            const id = Number(req.params.id);
            await admin_route_service_1.default.deleteRoute(id);
            res.status(200).json({ status: 'success', message: 'Ruta de aprendizaje eliminada exitosamente' });
        }
        catch (error) {
            next(error);
        }
    }
    async addStory(req, res, next) {
        try {
            const pathId = Number(req.params.id);
            const { storyId, story_id, order } = req.body;
            const finalStoryId = Number(storyId || story_id);
            const payload = { storyId: finalStoryId };
            if (order !== undefined && order !== null) {
                payload.order = Number(order);
            }
            const story = await admin_route_service_1.default.addStoryToRoute(pathId, payload);
            res.status(201).json({ status: 'success', story });
        }
        catch (error) {
            next(error);
        }
    }
    async removeStory(req, res, next) {
        try {
            const pathId = Number(req.params.id);
            const storyId = Number(req.params.storyId);
            await admin_route_service_1.default.removeStoryFromRoute(pathId, storyId);
            res.status(200).json({ status: 'success', message: 'Historia eliminada de la ruta exitosamente' });
        }
        catch (error) {
            next(error);
        }
    }
    async reorderStories(req, res, next) {
        try {
            const pathId = Number(req.params.id);
            const { stories } = req.body;
            // stories can be [{ storyId, order }] or [{ story_id, order }]
            const formatted = Array.isArray(stories)
                ? stories.map((s) => ({
                    storyId: Number(s.storyId || s.story_id),
                    order: Number(s.order),
                }))
                : [];
            const route = await admin_route_service_1.default.reorderStories(pathId, formatted);
            res.status(200).json({ status: 'success', route });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.default = new AdminRouteController();
//# sourceMappingURL=admin.route.controller.js.map