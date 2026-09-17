import { Request, Response, NextFunction } from 'express';
import adminAvatarService from './admin.avatar.service';

class AdminAvatarController {
    async list(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const avatars = await adminAvatarService.listAvatars();
            res.status(200).json({ status: 'success', avatars });
        } catch (error) {
            next(error);
        }
    }

    async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            const avatar = await adminAvatarService.getAvatarById(id);
            res.status(200).json({ status: 'success', avatar });
        } catch (error) {
            next(error);
        }
    }

    async create(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { name, description, voiceId } = req.body;
            const avatar = await adminAvatarService.createAvatar({ name, description, voiceId });
            res.status(201).json({ status: 'success', avatar });
        } catch (error) {
            next(error);
        }
    }

    async update(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            const { name, description, voiceId } = req.body;
            const avatar = await adminAvatarService.updateAvatar(id, { name, description, voiceId });
            res.status(200).json({ status: 'success', avatar });
        } catch (error) {
            next(error);
        }
    }

    async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            await adminAvatarService.deleteAvatar(id);
            res.status(200).json({ status: 'success', message: 'Avatar eliminado exitosamente' });
        } catch (error) {
            next(error);
        }
    }
}

export default new AdminAvatarController();
