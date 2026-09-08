"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const admin_category_repository_1 = __importDefault(require("./admin.category.repository"));
const AppError_1 = __importDefault(require("../../../shared/errors/AppError"));
class AdminCategoryService {
    async listCategories() {
        return admin_category_repository_1.default.findAll();
    }
    async getCategoryById(id) {
        const category = await admin_category_repository_1.default.findById(id);
        if (!category)
            throw new AppError_1.default(404, 'Categoría no encontrada');
        return category;
    }
    async createCategory(data) {
        if (!data.name || !data.name.trim()) {
            throw new AppError_1.default(400, 'El nombre de la categoría es obligatorio');
        }
        // Generar slug si no se envía
        const slug = data.slug && data.slug.trim()
            ? data.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
            : data.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        const existingSlug = await admin_category_repository_1.default.findBySlug(slug);
        if (existingSlug) {
            throw new AppError_1.default(400, `Ya existe una categoría con el slug "${slug}"`);
        }
        const existingName = await admin_category_repository_1.default.findByName(data.name.trim());
        if (existingName) {
            throw new AppError_1.default(400, `Ya existe una categoría con el nombre "${data.name.trim()}"`);
        }
        return admin_category_repository_1.default.create({
            name: data.name.trim(),
            slug,
            description: data.description?.trim() || null,
            icon: data.icon?.trim() || null,
        });
    }
    async updateCategory(id, data) {
        const category = await admin_category_repository_1.default.findById(id);
        if (!category)
            throw new AppError_1.default(404, 'Categoría no encontrada');
        const updatePayload = {};
        if (data.name !== undefined) {
            const trimmedName = data.name.trim();
            if (!trimmedName)
                throw new AppError_1.default(400, 'El nombre no puede estar vacío');
            const existingName = await admin_category_repository_1.default.findByName(trimmedName);
            if (existingName && existingName.id !== id) {
                throw new AppError_1.default(400, `Ya existe una categoría con el nombre "${trimmedName}"`);
            }
            updatePayload.name = trimmedName;
        }
        if (data.slug !== undefined) {
            const cleanSlug = data.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            if (!cleanSlug)
                throw new AppError_1.default(400, 'El slug no puede estar vacío');
            const existingSlug = await admin_category_repository_1.default.findBySlug(cleanSlug);
            if (existingSlug && existingSlug.id !== id) {
                throw new AppError_1.default(400, `Ya existe una categoría con el slug "${cleanSlug}"`);
            }
            updatePayload.slug = cleanSlug;
        }
        if (data.description !== undefined) {
            updatePayload.description = data.description?.trim() || null;
        }
        if (data.icon !== undefined) {
            updatePayload.icon = data.icon?.trim() || null;
        }
        return admin_category_repository_1.default.update(id, updatePayload);
    }
    async deleteCategory(id) {
        const category = await admin_category_repository_1.default.findById(id);
        if (!category)
            throw new AppError_1.default(404, 'Categoría no encontrada');
        return admin_category_repository_1.default.delete(id);
    }
}
exports.default = new AdminCategoryService();
//# sourceMappingURL=admin.category.service.js.map