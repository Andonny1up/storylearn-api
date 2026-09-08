"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const admin_user_repository_1 = __importDefault(require("./admin.user.repository"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const AppError_1 = __importDefault(require("../../../shared/errors/AppError"));
class AdminUserService {
    async listUsers(filters) {
        return admin_user_repository_1.default.findAll(filters);
    }
    async getUserById(id) {
        const user = await admin_user_repository_1.default.findById(id);
        if (!user)
            throw new AppError_1.default(404, 'Usuario no encontrado');
        return user;
    }
    async createUser(data) {
        if (!data.email || !data.email.trim())
            throw new AppError_1.default(400, 'El email es obligatorio');
        if (!data.username || !data.username.trim())
            throw new AppError_1.default(400, 'El username es obligatorio');
        if (!data.password || data.password.length < 6)
            throw new AppError_1.default(400, 'La contraseña debe tener al menos 6 caracteres');
        const existingEmail = await admin_user_repository_1.default.findByEmail(data.email.trim().toLowerCase());
        if (existingEmail)
            throw new AppError_1.default(400, 'El correo electrónico ya está registrado');
        const existingUsername = await admin_user_repository_1.default.findByUsername(data.username.trim());
        if (existingUsername)
            throw new AppError_1.default(400, 'El nombre de usuario ya está registrado');
        const hashedPassword = await bcryptjs_1.default.hash(data.password, 10);
        const newUser = await admin_user_repository_1.default.create({
            email: data.email.trim().toLowerCase(),
            username: data.username.trim(),
            password: hashedPassword,
            firstName: data.firstName?.trim() || '',
            lastName: data.lastName?.trim() || '',
            isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
            isStaff: data.isStaff !== undefined ? Boolean(data.isStaff) : false,
            isSuperuser: data.isSuperuser !== undefined ? Boolean(data.isSuperuser) : false,
        });
        const { password, ...userWithoutPassword } = newUser;
        return userWithoutPassword;
    }
    async updateUser(id, data) {
        const user = await admin_user_repository_1.default.findById(id);
        if (!user)
            throw new AppError_1.default(404, 'Usuario no encontrado');
        const updatePayload = {};
        if (data.email !== undefined) {
            const cleanEmail = data.email.trim().toLowerCase();
            if (!cleanEmail)
                throw new AppError_1.default(400, 'El correo no puede estar vacío');
            const existing = await admin_user_repository_1.default.findByEmail(cleanEmail);
            if (existing && existing.id !== id) {
                throw new AppError_1.default(400, 'El correo electrónico ya está en uso por otro usuario');
            }
            updatePayload.email = cleanEmail;
        }
        if (data.username !== undefined) {
            const cleanUsername = data.username.trim();
            if (!cleanUsername)
                throw new AppError_1.default(400, 'El username no puede estar vacío');
            const existing = await admin_user_repository_1.default.findByUsername(cleanUsername);
            if (existing && existing.id !== id) {
                throw new AppError_1.default(400, 'El nombre de usuario ya está en uso por otro usuario');
            }
            updatePayload.username = cleanUsername;
        }
        if (data.firstName !== undefined)
            updatePayload.firstName = data.firstName?.trim() || '';
        if (data.lastName !== undefined)
            updatePayload.lastName = data.lastName?.trim() || '';
        if (data.isActive !== undefined)
            updatePayload.isActive = Boolean(data.isActive);
        if (data.isStaff !== undefined)
            updatePayload.isStaff = Boolean(data.isStaff);
        if (data.isSuperuser !== undefined)
            updatePayload.isSuperuser = Boolean(data.isSuperuser);
        const updated = await admin_user_repository_1.default.update(id, updatePayload);
        const { password, ...userWithoutPassword } = updated;
        return userWithoutPassword;
    }
    async resetPassword(id, newPassword) {
        const user = await admin_user_repository_1.default.findById(id);
        if (!user)
            throw new AppError_1.default(404, 'Usuario no encontrado');
        if (!newPassword || newPassword.length < 6) {
            throw new AppError_1.default(400, 'La nueva contraseña debe tener al menos 6 caracteres');
        }
        const hashedPassword = await bcryptjs_1.default.hash(newPassword, 10);
        await admin_user_repository_1.default.update(id, { password: hashedPassword });
        return { success: true, message: 'Contraseña actualizada exitosamente' };
    }
    async deleteUser(id) {
        const user = await admin_user_repository_1.default.findById(id);
        if (!user)
            throw new AppError_1.default(404, 'Usuario no encontrado');
        // Soft delete para seguridad (desactivar usuario)
        await admin_user_repository_1.default.update(id, { isActive: false });
        return { success: true, message: 'Usuario desactivado exitosamente' };
    }
}
exports.default = new AdminUserService();
//# sourceMappingURL=admin.user.service.js.map