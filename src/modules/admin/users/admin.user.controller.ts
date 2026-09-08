import { Request, Response, NextFunction } from 'express';
import adminUserService from './admin.user.service';

class AdminUserController {
    async list(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { search, isActive, isStaff, isSuperuser, limit, offset } = req.query;

            const filters: any = {};
            if (search) filters.search = String(search);
            if (isActive !== undefined) filters.isActive = isActive === 'true';
            if (isStaff !== undefined) filters.isStaff = isStaff === 'true';
            if (isSuperuser !== undefined) filters.isSuperuser = isSuperuser === 'true';
            if (limit) filters.limit = Number(limit);
            if (offset) filters.offset = Number(offset);

            const result = await adminUserService.listUsers(filters);
            res.status(200).json({ status: 'success', ...result });
        } catch (error) {
            next(error);
        }
    }

    async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            const user = await adminUserService.getUserById(id);
            res.status(200).json({ status: 'success', user });
        } catch (error) {
            next(error);
        }
    }

    async create(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const user = await adminUserService.createUser(req.body);
            res.status(201).json({ status: 'success', user });
        } catch (error) {
            next(error);
        }
    }

    async update(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            const user = await adminUserService.updateUser(id, req.body);
            res.status(200).json({ status: 'success', user });
        } catch (error) {
            next(error);
        }
    }

    async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            const { newPassword } = req.body;
            const result = await adminUserService.resetPassword(id, newPassword);
            res.status(200).json({ status: 'success', ...result });
        } catch (error) {
            next(error);
        }
    }

    async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            const result = await adminUserService.deleteUser(id);
            res.status(200).json({ status: 'success', ...result });
        } catch (error) {
            next(error);
        }
    }
}

export default new AdminUserController();
