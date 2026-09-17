"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const admin_avatar_repository_1 = __importDefault(require("./admin.avatar.repository"));
const AppError_1 = __importDefault(require("../../../shared/errors/AppError"));
class AdminAvatarService {
    async listAvatars() {
        return admin_avatar_repository_1.default.findAll();
    }
    async getAvatarById(id) {
        const avatar = await admin_avatar_repository_1.default.findById(id);
        if (!avatar)
            throw new AppError_1.default(404, 'Avatar no encontrado');
        return avatar;
    }
    async createAvatar(data) {
        if (!data.name || !data.name.trim()) {
            throw new AppError_1.default(400, 'El nombre del avatar es obligatorio');
        }
        const existing = await admin_avatar_repository_1.default.findByName(data.name.trim());
        if (existing) {
            throw new AppError_1.default(400, `Ya existe un avatar con el nombre "${data.name.trim()}"`);
        }
        return admin_avatar_repository_1.default.create({
            name: data.name.trim(),
            description: data.description?.trim() || '',
            voiceId: data.voiceId?.trim() || null,
        });
    }
    async updateAvatar(id, data) {
        const avatar = await admin_avatar_repository_1.default.findById(id);
        if (!avatar)
            throw new AppError_1.default(404, 'Avatar no encontrado');
        const updatePayload = {};
        if (data.name !== undefined) {
            const trimmedName = data.name.trim();
            if (!trimmedName)
                throw new AppError_1.default(400, 'El nombre no puede estar vacío');
            const existing = await admin_avatar_repository_1.default.findByName(trimmedName);
            if (existing && existing.id !== id) {
                throw new AppError_1.default(400, `Ya existe un avatar con el nombre "${trimmedName}"`);
            }
            updatePayload.name = trimmedName;
        }
        if (data.description !== undefined) {
            updatePayload.description = data.description?.trim() || '';
        }
        if (data.voiceId !== undefined) {
            updatePayload.voiceId = data.voiceId?.trim() || null;
        }
        return admin_avatar_repository_1.default.update(id, updatePayload);
    }
    async deleteAvatar(id) {
        const avatar = await admin_avatar_repository_1.default.findById(id);
        if (!avatar)
            throw new AppError_1.default(404, 'Avatar no encontrado');
        return admin_avatar_repository_1.default.delete(id);
    }
}
exports.default = new AdminAvatarService();
//# sourceMappingURL=admin.avatar.service.js.map