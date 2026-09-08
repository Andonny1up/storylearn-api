import { Request, Response, NextFunction } from 'express';
import adminCategoryService from './admin.category.service';

class AdminCategoryController {
    async list(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const categories = await adminCategoryService.listCategories();
            res.status(200).json({ status: 'success', categories });
        } catch (error) {
            next(error);
        }
    }

    async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            const category = await adminCategoryService.getCategoryById(id);
            res.status(200).json({ status: 'success', category });
        } catch (error) {
            next(error);
        }
    }

    async create(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { name, slug, description, icon } = req.body;
            const category = await adminCategoryService.createCategory({ name, slug, description, icon });
            res.status(201).json({ status: 'success', category });
        } catch (error) {
            next(error);
        }
    }

    async update(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            const { name, slug, description, icon } = req.body;
            const category = await adminCategoryService.updateCategory(id, { name, slug, description, icon });
            res.status(200).json({ status: 'success', category });
        } catch (error) {
            next(error);
        }
    }

    async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = Number(req.params.id);
            await adminCategoryService.deleteCategory(id);
            res.status(200).json({ status: 'success', message: 'Categoría eliminada exitosamente' });
        } catch (error) {
            next(error);
        }
    }
}

export default new AdminCategoryController();
