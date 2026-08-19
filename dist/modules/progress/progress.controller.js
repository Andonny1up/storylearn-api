"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const progress_service_1 = __importDefault(require("./progress.service"));
class ProgressController {
    async listProgress(req, res, next) {
        try {
            const userId = req.user.id;
            const progress = await progress_service_1.default.getMyProgress(userId);
            res.status(200).json({
                status: 'success',
                progress,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async upsertProgress(req, res, next) {
        try {
            const userId = req.user.id;
            const { story, current_segment, completed } = req.body;
            const progressData = {};
            if (current_segment !== undefined)
                progressData.currentSegment = Number(current_segment);
            if (completed !== undefined)
                progressData.completed = Boolean(completed);
            const progress = await progress_service_1.default.upsertProgress(userId, Number(story), progressData);
            res.status(200).json({
                status: 'success',
                progress,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async markCompletedByStoryId(req, res, next) {
        try {
            const userId = req.user.id;
            const { story_id } = req.body;
            const progress = await progress_service_1.default.markCompletedByStoryId(userId, Number(story_id));
            res.status(200).json({
                status: 'success',
                progress,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async updateSegment(req, res, next) {
        try {
            const userId = req.user.id;
            const progressId = Number(req.params.id);
            const { current_segment } = req.body;
            const progress = await progress_service_1.default.updateSegment(userId, progressId, Number(current_segment));
            res.status(200).json({
                status: 'success',
                progress,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async markCompleted(req, res, next) {
        try {
            const userId = req.user.id;
            const progressId = Number(req.params.id);
            const progress = await progress_service_1.default.markCompleted(userId, progressId);
            res.status(200).json({
                status: 'success',
                progress,
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.default = new ProgressController();
//# sourceMappingURL=progress.controller.js.map