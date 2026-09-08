"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const admin_user_service_1 = __importDefault(require("./admin.user.service"));
class AdminUserController {
    async list(req, res, next) {
        try {
            const { search, isActive, isStaff, isSuperuser, limit, offset } = req.query;
            const filters = {};
            if (search)
                filters.search = String(search);
            if (isActive !== undefined)
                filters.isActive = isActive === 'true';
            if (isStaff !== undefined)
                filters.isStaff = isStaff === 'true';
            if (isSuperuser !== undefined)
                filters.isSuperuser = isSuperuser === 'true';
            if (limit)
                filters.limit = Number(limit);
            if (offset)
                filters.offset = Number(offset);
            const result = await admin_user_service_1.default.listUsers(filters);
            res.status(200).json({ status: 'success', ...result });
        }
        catch (error) {
            next(error);
        }
    }
    async getById(req, res, next) {
        try {
            const id = Number(req.params.id);
            const user = await admin_user_service_1.default.getUserById(id);
            res.status(200).json({ status: 'success', user });
        }
        catch (error) {
            next(error);
        }
    }
    async create(req, res, next) {
        try {
            const user = await admin_user_service_1.default.createUser(req.body);
            res.status(201).json({ status: 'success', user });
        }
        catch (error) {
            next(error);
        }
    }
    async update(req, res, next) {
        try {
            const id = Number(req.params.id);
            const user = await admin_user_service_1.default.updateUser(id, req.body);
            res.status(200).json({ status: 'success', user });
        }
        catch (error) {
            next(error);
        }
    }
    async resetPassword(req, res, next) {
        try {
            const id = Number(req.params.id);
            const { newPassword } = req.body;
            const result = await admin_user_service_1.default.resetPassword(id, newPassword);
            res.status(200).json({ status: 'success', ...result });
        }
        catch (error) {
            next(error);
        }
    }
    async delete(req, res, next) {
        try {
            const id = Number(req.params.id);
            const result = await admin_user_service_1.default.deleteUser(id);
            res.status(200).json({ status: 'success', ...result });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.default = new AdminUserController();
//# sourceMappingURL=admin.user.controller.js.map