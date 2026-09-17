"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const admin_avatar_service_1 = __importDefault(require("./admin.avatar.service"));
class AdminAvatarController {
    async list(req, res, next) {
        try {
            const avatars = await admin_avatar_service_1.default.listAvatars();
            res.status(200).json({ status: 'success', avatars });
        }
        catch (error) {
            next(error);
        }
    }
    async getById(req, res, next) {
        try {
            const id = Number(req.params.id);
            const avatar = await admin_avatar_service_1.default.getAvatarById(id);
            res.status(200).json({ status: 'success', avatar });
        }
        catch (error) {
            next(error);
        }
    }
    async create(req, res, next) {
        try {
            const { name, description, voiceId } = req.body;
            const avatar = await admin_avatar_service_1.default.createAvatar({ name, description, voiceId });
            res.status(201).json({ status: 'success', avatar });
        }
        catch (error) {
            next(error);
        }
    }
    async update(req, res, next) {
        try {
            const id = Number(req.params.id);
            const { name, description, voiceId } = req.body;
            const avatar = await admin_avatar_service_1.default.updateAvatar(id, { name, description, voiceId });
            res.status(200).json({ status: 'success', avatar });
        }
        catch (error) {
            next(error);
        }
    }
    async delete(req, res, next) {
        try {
            const id = Number(req.params.id);
            await admin_avatar_service_1.default.deleteAvatar(id);
            res.status(200).json({ status: 'success', message: 'Avatar eliminado exitosamente' });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.default = new AdminAvatarController();
//# sourceMappingURL=admin.avatar.controller.js.map