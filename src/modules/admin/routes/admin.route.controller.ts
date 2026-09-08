import { Request, Response, NextFunction } from 'express';
import adminRouteService from './admin.route.service';

class AdminRouteController {
    async list(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const routes = await adminRouteService.listRoutes();
            res.status(200).json({ status: 'success', routes });
        } catch (error) {
            next(error);
        }
    }

    async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            const route = await adminRouteService.getRouteById(id);
            res.status(200).json({ status: 'success', route });
        } catch (error) {
            next(error);
        }
    }

    async create(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { title, description, level, thumbnail, isActive, is_active } = req.body;
            const route = await adminRouteService.createRoute({
                title,
                description,
                level,
                thumbnail,
                isActive: isActive !== undefined ? isActive : is_active,
            });
            res.status(201).json({ status: 'success', route });
        } catch (error) {
            next(error);
        }
    }

    async update(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            const { title, description, level, thumbnail, isActive, is_active } = req.body;
            const route = await adminRouteService.updateRoute(id, {
                title,
                description,
                level,
                thumbnail,
                isActive: isActive !== undefined ? isActive : is_active,
            });
            res.status(200).json({ status: 'success', route });
        } catch (error) {
            next(error);
        }
    }

    async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            await adminRouteService.deleteRoute(id);
            res.status(200).json({ status: 'success', message: 'Ruta de aprendizaje eliminada exitosamente' });
        } catch (error) {
            next(error);
        }
    }

    async addStory(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const pathId = Number(req.params.id);
            const { storyId, story_id, order } = req.body;
            const finalStoryId = Number(storyId || story_id);

            const payload: { storyId: number; order?: number } = { storyId: finalStoryId };
            if (order !== undefined && order !== null) {
                payload.order = Number(order);
            }
            const story = await adminRouteService.addStoryToRoute(pathId, payload);
            res.status(201).json({ status: 'success', story });
        } catch (error) {
            next(error);
        }
    }

    async removeStory(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const pathId = Number(req.params.id);
            const storyId = Number(req.params.storyId);
            await adminRouteService.removeStoryFromRoute(pathId, storyId);
            res.status(200).json({ status: 'success', message: 'Historia eliminada de la ruta exitosamente' });
        } catch (error) {
            next(error);
        }
    }

    async reorderStories(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const pathId = Number(req.params.id);
            const { stories } = req.body;
            // stories can be [{ storyId, order }] or [{ story_id, order }]
            const formatted = Array.isArray(stories)
                ? stories.map((s: any) => ({
                      storyId: Number(s.storyId || s.story_id),
                      order: Number(s.order),
                  }))
                : [];
            const route = await adminRouteService.reorderStories(pathId, formatted);
            res.status(200).json({ status: 'success', route });
        } catch (error) {
            next(error);
        }
    }
}

export default new AdminRouteController();
