import adminUserRepository from './admin.user.repository';
import bcrypt from 'bcryptjs';
import AppError from '../../../shared/errors/AppError';

class AdminUserService {
    async listUsers(filters: { search?: string; isActive?: boolean; isStaff?: boolean; isSuperuser?: boolean; limit?: number; offset?: number }) {
        return adminUserRepository.findAll(filters);
    }

    async getUserById(id: number) {
        const user = await adminUserRepository.findById(id);
        if (!user) throw new AppError(404, 'Usuario no encontrado');
        return user;
    }

    async createUser(data: {
        email: string;
        username: string;
        password: string;
        firstName?: string;
        lastName?: string;
        isActive?: boolean;
        isStaff?: boolean;
        isSuperuser?: boolean;
    }) {
        if (!data.email || !data.email.trim()) throw new AppError(400, 'El email es obligatorio');
        if (!data.username || !data.username.trim()) throw new AppError(400, 'El username es obligatorio');
        if (!data.password || data.password.length < 6) throw new AppError(400, 'La contraseña debe tener al menos 6 caracteres');

        const existingEmail = await adminUserRepository.findByEmail(data.email.trim().toLowerCase());
        if (existingEmail) throw new AppError(400, 'El correo electrónico ya está registrado');

        const existingUsername = await adminUserRepository.findByUsername(data.username.trim());
        if (existingUsername) throw new AppError(400, 'El nombre de usuario ya está registrado');

        const hashedPassword = await bcrypt.hash(data.password, 10);

        const newUser = await adminUserRepository.create({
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

    async updateUser(id: number, data: {
        email?: string;
        username?: string;
        firstName?: string;
        lastName?: string;
        isActive?: boolean;
        isStaff?: boolean;
        isSuperuser?: boolean;
    }) {
        const user = await adminUserRepository.findById(id);
        if (!user) throw new AppError(404, 'Usuario no encontrado');

        const updatePayload: any = {};

        if (data.email !== undefined) {
            const cleanEmail = data.email.trim().toLowerCase();
            if (!cleanEmail) throw new AppError(400, 'El correo no puede estar vacío');
            const existing = await adminUserRepository.findByEmail(cleanEmail);
            if (existing && existing.id !== id) {
                throw new AppError(400, 'El correo electrónico ya está en uso por otro usuario');
            }
            updatePayload.email = cleanEmail;
        }

        if (data.username !== undefined) {
            const cleanUsername = data.username.trim();
            if (!cleanUsername) throw new AppError(400, 'El username no puede estar vacío');
            const existing = await adminUserRepository.findByUsername(cleanUsername);
            if (existing && existing.id !== id) {
                throw new AppError(400, 'El nombre de usuario ya está en uso por otro usuario');
            }
            updatePayload.username = cleanUsername;
        }

        if (data.firstName !== undefined) updatePayload.firstName = data.firstName?.trim() || '';
        if (data.lastName !== undefined) updatePayload.lastName = data.lastName?.trim() || '';
        if (data.isActive !== undefined) updatePayload.isActive = Boolean(data.isActive);
        if (data.isStaff !== undefined) updatePayload.isStaff = Boolean(data.isStaff);
        if (data.isSuperuser !== undefined) updatePayload.isSuperuser = Boolean(data.isSuperuser);

        const updated = await adminUserRepository.update(id, updatePayload);
        const { password, ...userWithoutPassword } = updated;
        return userWithoutPassword;
    }

    async resetPassword(id: number, newPassword: string) {
        const user = await adminUserRepository.findById(id);
        if (!user) throw new AppError(404, 'Usuario no encontrado');

        if (!newPassword || newPassword.length < 6) {
            throw new AppError(400, 'La nueva contraseña debe tener al menos 6 caracteres');
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await adminUserRepository.update(id, { password: hashedPassword });

        return { success: true, message: 'Contraseña actualizada exitosamente' };
    }

    async deleteUser(id: number) {
        const user = await adminUserRepository.findById(id);
        if (!user) throw new AppError(404, 'Usuario no encontrado');

        // Soft delete para seguridad (desactivar usuario)
        await adminUserRepository.update(id, { isActive: false });
        return { success: true, message: 'Usuario desactivado exitosamente' };
    }
}

export default new AdminUserService();
