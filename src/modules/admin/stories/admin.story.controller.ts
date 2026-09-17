import { Request, Response, NextFunction } from 'express';
import adminStoryService from './admin.story.service';

class AdminStoryController {
    async listStories(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { level, categoryId, isLocked, isActive, search } = req.query;

            const filters: any = {};
            if (level) filters.level = String(level);
            if (categoryId) filters.categoryId = Number(categoryId);
            if (isLocked !== undefined) filters.isLocked = isLocked === 'true';
            if (isActive !== undefined) filters.isActive = isActive === 'true';
            if (search) filters.search = String(search);

            const stories = await adminStoryService.listStories(filters);
            res.status(200).json({ status: 'success', stories });
        } catch (error) {
            next(error);
        }
    }

    async getStory(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            const story = await adminStoryService.getStoryById(id);
            res.status(200).json({ status: 'success', story });
        } catch (error) {
            next(error);
        }
    }

    async createStory(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { title, description, level, categoryId, thumbnail, isLocked, isActive, durationSeconds } = req.body;
            const createPayload: any = {
                title,
                description,
                level,
            };
            if (categoryId !== undefined && categoryId !== null) createPayload.categoryId = Number(categoryId);
            if (thumbnail !== undefined) createPayload.thumbnail = thumbnail;
            if (isLocked !== undefined) createPayload.isLocked = isLocked === 'true' || isLocked === true;
            if (isActive !== undefined) createPayload.isActive = isActive === 'true' || isActive === true;
            if (durationSeconds !== undefined) createPayload.durationSeconds = Number(durationSeconds);

            const story = await adminStoryService.createStory(createPayload);
            res.status(201).json({ status: 'success', story });
        } catch (error) {
            next(error);
        }
    }

    async updateStory(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            const story = await adminStoryService.updateStory(id, req.body);
            res.status(200).json({ status: 'success', story });
        } catch (error) {
            next(error);
        }
    }

    async deleteStory(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            await adminStoryService.deleteStory(id);
            res.status(200).json({ status: 'success', message: 'Historia eliminada exitosamente' });
        } catch (error) {
            next(error);
        }
    }

    // --- SEGMENTOS ---

    async listSegments(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const storyId = Number(req.params.id);
            const segments = await adminStoryService.listSegments(storyId);
            res.status(200).json({ status: 'success', segments });
        } catch (error) {
            next(error);
        }
    }

    async createSegment(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const storyId = Number(req.params.id);
            const file = req.file;
            const body = req.body;

            const segment = await adminStoryService.createSegment(storyId, body, file);
            res.status(201).json({ status: 'success', segment });
        } catch (error) {
            next(error);
        }
    }

    async updateSegment(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const storyId = Number(req.params.id);
            const segmentId = Number(req.params.segId);
            const file = req.file;
            const body = req.body;

            const segment = await adminStoryService.updateSegment(storyId, segmentId, body, file);
            res.status(200).json({ status: 'success', segment });
        } catch (error) {
            next(error);
        }
    }

    async deleteSegment(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const storyId = Number(req.params.id);
            const segmentId = Number(req.params.segId);

            await adminStoryService.deleteSegment(storyId, segmentId);
            res.status(200).json({ status: 'success', message: 'Segmento eliminado exitosamente' });
        } catch (error) {
            next(error);
        }
    }

    async searchSegments(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { avatarId, storyId, search, exactText, limit, page } = req.query;

            const filters: any = {};
            if (avatarId) filters.avatarId = Number(avatarId);
            if (storyId) filters.storyId = Number(storyId);
            if (search) filters.search = String(search).trim();
            if (exactText) filters.exactText = String(exactText).trim();
            if (limit) filters.limit = Math.max(1, Math.min(Number(limit), 100));
            if (page) filters.page = Math.max(1, Number(page));

            const result = await adminStoryService.searchSegments(filters);
            res.status(200).json({ status: 'success', ...result });
        } catch (error) {
            next(error);
        }
    }
}

export default new AdminStoryController();
