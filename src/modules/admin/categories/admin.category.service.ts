import adminCategoryRepository from './admin.category.repository';
import AppError from '../../../shared/errors/AppError';
import { Category } from '@prisma/client';

class AdminCategoryService {
    async listCategories() {
        return adminCategoryRepository.findAll();
    }

    async getCategoryById(id: number) {
        const category = await adminCategoryRepository.findById(id);
        if (!category) throw new AppError(404, 'Categoría no encontrada');
        return category;
    }

    async createCategory(data: { name: string; slug?: string; description?: string; icon?: string }) {
        if (!data.name || !data.name.trim()) {
            throw new AppError(400, 'El nombre de la categoría es obligatorio');
        }

        // Generar slug si no se envía
        const slug = data.slug && data.slug.trim()
            ? data.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
            : data.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

        const existingSlug = await adminCategoryRepository.findBySlug(slug);
        if (existingSlug) {
            throw new AppError(400, `Ya existe una categoría con el slug "${slug}"`);
        }

        const existingName = await adminCategoryRepository.findByName(data.name.trim());
        if (existingName) {
            throw new AppError(400, `Ya existe una categoría con el nombre "${data.name.trim()}"`);
        }

        return adminCategoryRepository.create({
            name: data.name.trim(),
            slug,
            description: data.description?.trim() || null,
            icon: data.icon?.trim() || null,
        });
    }

    async updateCategory(id: number, data: { name?: string; slug?: string; description?: string; icon?: string }) {
        const category = await adminCategoryRepository.findById(id);
        if (!category) throw new AppError(404, 'Categoría no encontrada');

        const updatePayload: any = {};

        if (data.name !== undefined) {
            const trimmedName = data.name.trim();
            if (!trimmedName) throw new AppError(400, 'El nombre no puede estar vacío');
            const existingName = await adminCategoryRepository.findByName(trimmedName);
            if (existingName && existingName.id !== id) {
                throw new AppError(400, `Ya existe una categoría con el nombre "${trimmedName}"`);
            }
            updatePayload.name = trimmedName;
        }

        if (data.slug !== undefined) {
            const cleanSlug = data.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            if (!cleanSlug) throw new AppError(400, 'El slug no puede estar vacío');
            const existingSlug = await adminCategoryRepository.findBySlug(cleanSlug);
            if (existingSlug && existingSlug.id !== id) {
                throw new AppError(400, `Ya existe una categoría con el slug "${cleanSlug}"`);
            }
            updatePayload.slug = cleanSlug;
        }

        if (data.description !== undefined) {
            updatePayload.description = data.description?.trim() || null;
        }

        if (data.icon !== undefined) {
            updatePayload.icon = data.icon?.trim() || null;
        }

        return adminCategoryRepository.update(id, updatePayload);
    }

    async deleteCategory(id: number) {
        const category = await adminCategoryRepository.findById(id);
        if (!category) throw new AppError(404, 'Categoría no encontrada');

        return adminCategoryRepository.delete(id);
    }
}

export default new AdminCategoryService();
