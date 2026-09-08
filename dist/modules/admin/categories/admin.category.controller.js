"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const admin_category_service_1 = __importDefault(require("./admin.category.service"));
class AdminCategoryController {
    async list(req, res, next) {
        try {
            const categories = await admin_category_service_1.default.listCategories();
            res.status(200).json({ status: 'success', categories });
        }
        catch (error) {
            next(error);
        }
    }
    async getById(req, res, next) {
        try {
            const id = Number(req.params.id);
            const category = await admin_category_service_1.default.getCategoryById(id);
            res.status(200).json({ status: 'success', category });
        }
        catch (error) {
            next(error);
        }
    }
    async create(req, res, next) {
        try {
            const { name, slug, description, icon } = req.body;
            const category = await admin_category_service_1.default.createCategory({ name, slug, description, icon });
            res.status(201).json({ status: 'success', category });
        }
        catch (error) {
            next(error);
        }
    }
    async update(req, res, next) {
        try {
            const id = Number(req.params.id);
            const { name, slug, description, icon } = req.body;
            const category = await admin_category_service_1.default.updateCategory(id, { name, slug, description, icon });
            res.status(200).json({ status: 'success', category });
        }
        catch (error) {
            next(error);
        }
    }
    async delete(req, res, next) {
        try {
            const id = Number(req.params.id);
            await admin_category_service_1.default.deleteCategory(id);
            res.status(200).json({ status: 'success', message: 'Categoría eliminada exitosamente' });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.default = new AdminCategoryController();
//# sourceMappingURL=admin.category.controller.js.map