"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const admin_story_service_1 = __importDefault(require("./admin.story.service"));
class AdminStoryController {
    async listStories(req, res, next) {
        try {
            const { level, categoryId, isLocked, isActive, search } = req.query;
            const filters = {};
            if (level)
                filters.level = String(level);
            if (categoryId)
                filters.categoryId = Number(categoryId);
            if (isLocked !== undefined)
                filters.isLocked = isLocked === 'true';
            if (isActive !== undefined)
                filters.isActive = isActive === 'true';
            if (search)
                filters.search = String(search);
            const stories = await admin_story_service_1.default.listStories(filters);
            res.status(200).json({ status: 'success', stories });
        }
        catch (error) {
            next(error);
        }
    }
    async getStory(req, res, next) {
        try {
            const id = Number(req.params.id);
            const story = await admin_story_service_1.default.getStoryById(id);
            res.status(200).json({ status: 'success', story });
        }
        catch (error) {
            next(error);
        }
    }
    async createStory(req, res, next) {
        try {
            const { title, description, level, categoryId, thumbnail, isLocked, isActive, durationSeconds } = req.body;
            const createPayload = {
                title,
                description,
                level,
            };
            if (categoryId !== undefined && categoryId !== null)
                createPayload.categoryId = Number(categoryId);
            if (thumbnail !== undefined)
                createPayload.thumbnail = thumbnail;
            if (isLocked !== undefined)
                createPayload.isLocked = isLocked === 'true' || isLocked === true;
            if (isActive !== undefined)
                createPayload.isActive = isActive === 'true' || isActive === true;
            if (durationSeconds !== undefined)
                createPayload.durationSeconds = Number(durationSeconds);
            const story = await admin_story_service_1.default.createStory(createPayload);
            res.status(201).json({ status: 'success', story });
        }
        catch (error) {
            next(error);
        }
    }
    async updateStory(req, res, next) {
        try {
            const id = Number(req.params.id);
            const story = await admin_story_service_1.default.updateStory(id, req.body);
            res.status(200).json({ status: 'success', story });
        }
        catch (error) {
            next(error);
        }
    }
    async deleteStory(req, res, next) {
        try {
            const id = Number(req.params.id);
            await admin_story_service_1.default.deleteStory(id);
            res.status(200).json({ status: 'success', message: 'Historia eliminada exitosamente' });
        }
        catch (error) {
            next(error);
        }
    }
    // --- SEGMENTOS ---
    async listSegments(req, res, next) {
        try {
            const storyId = Number(req.params.id);
            const segments = await admin_story_service_1.default.listSegments(storyId);
            res.status(200).json({ status: 'success', segments });
        }
        catch (error) {
            next(error);
        }
    }
    async createSegment(req, res, next) {
        try {
            const storyId = Number(req.params.id);
            const file = req.file;
            const body = req.body;
            const segment = await admin_story_service_1.default.createSegment(storyId, body, file);
            res.status(201).json({ status: 'success', segment });
        }
        catch (error) {
            next(error);
        }
    }
    async updateSegment(req, res, next) {
        try {
            const storyId = Number(req.params.id);
            const segmentId = Number(req.params.segId);
            const file = req.file;
            const body = req.body;
            const segment = await admin_story_service_1.default.updateSegment(storyId, segmentId, body, file);
            res.status(200).json({ status: 'success', segment });
        }
        catch (error) {
            next(error);
        }
    }
    async deleteSegment(req, res, next) {
        try {
            const storyId = Number(req.params.id);
            const segmentId = Number(req.params.segId);
            await admin_story_service_1.default.deleteSegment(storyId, segmentId);
            res.status(200).json({ status: 'success', message: 'Segmento eliminado exitosamente' });
        }
        catch (error) {
            next(error);
        }
    }
    async searchSegments(req, res, next) {
        try {
            const { avatarId, storyId, search, exactText, limit, page } = req.query;
            const filters = {};
            if (avatarId)
                filters.avatarId = Number(avatarId);
            if (storyId)
                filters.storyId = Number(storyId);
            if (search)
                filters.search = String(search).trim();
            if (exactText)
                filters.exactText = String(exactText).trim();
            if (limit)
                filters.limit = Math.max(1, Math.min(Number(limit), 100));
            if (page)
                filters.page = Math.max(1, Number(page));
            const result = await admin_story_service_1.default.searchSegments(filters);
            res.status(200).json({ status: 'success', ...result });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.default = new AdminStoryController();
//# sourceMappingURL=admin.story.controller.js.map