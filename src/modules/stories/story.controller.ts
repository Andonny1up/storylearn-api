import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import envs from '../../config/env';
import storyService from './story.service';

const getOptionalUserId = (req: Request): number | undefined => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        if (!token) return undefined;
        try {
            const payload = jwt.verify(token, envs.JWT_SECRET as string) as any;
            return payload.userId;
        } catch (error) {
            // Ignorar errores de verificación de token en rutas públicas
        }
    }
    return undefined;
};

class StoryController {
    async listCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const categories = await storyService.getCategories();
            res.status(200).json({
                status: 'success',
                categories,
            });
        } catch (error) {
            next(error);
        }
    }

    async getCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { slug } = req.params;
            const category = await storyService.getCategoryBySlug(slug as string);
            res.status(200).json({
                status: 'success',
                category,
            });
        } catch (error) {
            next(error);
        }
    }

    async listAvatars(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const avatars = await storyService.getAvatars();
            res.status(200).json({
                status: 'success',
                avatars,
            });
        } catch (error) {
            next(error);
        }
    }

    async listStories(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = getOptionalUserId(req);
            const { level, categoryId, isLocked, search, page, limit } = req.query;

            const filters: {
                level?: string;
                categoryId?: number;
                isLocked?: boolean;
                search?: string;
                page?: number;
                limit?: number;
            } = {};
            if (level) filters.level = String(level);
            if (categoryId) filters.categoryId = Number(categoryId);
            if (isLocked !== undefined) filters.isLocked = isLocked === 'true';
            if (search) filters.search = String(search);
            if (page && Number(page) > 0) filters.page = Math.floor(Number(page));
            if (limit && Number(limit) > 0) filters.limit = Math.min(50, Math.floor(Number(limit)));

            const result = await storyService.getStories(filters, userId);
            res.status(200).json({
                status: 'success',
                stories: result.stories,
                pagination: result.pagination,
            });
        } catch (error) {
            next(error);
        }
    }

    async getStory(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = getOptionalUserId(req);
            const id = Number(req.params.id);
            
            const story = await storyService.getStoryDetail(id, userId);
            res.status(200).json({
                status: 'success',
                story,
            });
        } catch (error) {
            next(error);
        }
    }

    async getFeed(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = getOptionalUserId(req);
            const { level, limit } = req.query;

            const filters: { level?: string; limit?: number } = {};
            if (level) filters.level = String(level);
            if (limit && Number(limit) > 0) filters.limit = Number(limit);

            const clips = await storyService.getAudioFeed(filters, userId);
            res.status(200).json({
                status: 'success',
                clips,
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new StoryController();
