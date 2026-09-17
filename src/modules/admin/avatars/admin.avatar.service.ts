import adminAvatarRepository from './admin.avatar.repository';
import AppError from '../../../shared/errors/AppError';

class AdminAvatarService {
    async listAvatars() {
        return adminAvatarRepository.findAll();
    }

    async getAvatarById(id: number) {
        const avatar = await adminAvatarRepository.findById(id);
        if (!avatar) throw new AppError(404, 'Avatar no encontrado');
        return avatar;
    }

    async createAvatar(data: { name: string; description?: string; voiceId?: string | null }) {
        if (!data.name || !data.name.trim()) {
            throw new AppError(400, 'El nombre del avatar es obligatorio');
        }

        const existing = await adminAvatarRepository.findByName(data.name.trim());
        if (existing) {
            throw new AppError(400, `Ya existe un avatar con el nombre "${data.name.trim()}"`);
        }

        return adminAvatarRepository.create({
            name: data.name.trim(),
            description: data.description?.trim() || '',
            voiceId: data.voiceId?.trim() || null,
        });
    }

    async updateAvatar(id: number, data: { name?: string; description?: string; voiceId?: string | null }) {
        const avatar = await adminAvatarRepository.findById(id);
        if (!avatar) throw new AppError(404, 'Avatar no encontrado');

        const updatePayload: any = {};

        if (data.name !== undefined) {
            const trimmedName = data.name.trim();
            if (!trimmedName) throw new AppError(400, 'El nombre no puede estar vacío');
            const existing = await adminAvatarRepository.findByName(trimmedName);
            if (existing && existing.id !== id) {
                throw new AppError(400, `Ya existe un avatar con el nombre "${trimmedName}"`);
            }
            updatePayload.name = trimmedName;
        }

        if (data.description !== undefined) {
            updatePayload.description = data.description?.trim() || '';
        }

        if (data.voiceId !== undefined) {
            updatePayload.voiceId = data.voiceId?.trim() || null;
        }

        return adminAvatarRepository.update(id, updatePayload);
    }

    async deleteAvatar(id: number) {
        const avatar = await adminAvatarRepository.findById(id);
        if (!avatar) throw new AppError(404, 'Avatar no encontrado');

        return adminAvatarRepository.delete(id);
    }
}

export default new AdminAvatarService();
