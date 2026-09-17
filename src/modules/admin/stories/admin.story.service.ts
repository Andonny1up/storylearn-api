import adminStoryRepository from './admin.story.repository';
import AppError from '../../../shared/errors/AppError';
import { uploadFileToR2 } from '../../../config/cloudflare';
import envs from '../../../config/env';

class AdminStoryService {
    private buildFileUrl(path: string | null | undefined): string | null {
        if (!path) return null;
        if (path.startsWith('http://') || path.startsWith('https://')) {
            return path;
        }
        const domain = envs.AWS_CUSTOM_DOMAIN || process.env.AWS_S3_CUSTOM_DOMAIN;
        if (!domain) return path;

        const cleanDomain = domain.startsWith('http')
            ? domain.replace(/\/+$/, '')
            : `https://${domain.replace(/\/+$/, '')}`;
        const cleanPath = path.replace(/^\/+/, '');

        return `${cleanDomain}/${cleanPath}`;
    }

    private extractStorageKey(urlOrPath: string | null | undefined): string {
        if (!urlOrPath) return '';
        let cleaned = urlOrPath.trim();

        const domain = envs.AWS_CUSTOM_DOMAIN || process.env.AWS_S3_CUSTOM_DOMAIN;
        if (domain) {
            const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/+$/, '');
            const regex = new RegExp(`^https?:\\/\\/${cleanDomain.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\/+(.*)$`, 'i');
            const match = cleaned.match(regex);
            if (match && match[1]) {
                cleaned = match[1];
            }
        }

        return cleaned;
    }

    private async resolveAudioFile(
        file?: Express.Multer.File,
        audioInput?: string | null
    ): Promise<string | null> {
        if (file) {
            const uploadResult = await uploadFileToR2(file.buffer, file.originalname, file.mimetype, 'audio/stories');
            return uploadResult.key;
        }
        if (audioInput && audioInput.trim()) {
            return this.extractStorageKey(audioInput);
        }
        return null;
    }

    async listStories(filters: { level?: string; categoryId?: number; isLocked?: boolean; isActive?: boolean; search?: string }) {
        const stories = await adminStoryRepository.findAll(filters);
        return stories.map((story) => ({
            ...story,
            thumbnail: this.buildFileUrl(story.thumbnail),
            category: story.category ? {
                ...story.category,
                icon: this.buildFileUrl(story.category.icon),
            } : null,
        }));
    }

    async getStoryById(id: number) {
        const story = await adminStoryRepository.findById(id);
        if (!story) throw new AppError(404, 'Historia no encontrada');

        return {
            ...story,
            thumbnail: this.buildFileUrl(story.thumbnail),
            category: story.category ? {
                ...story.category,
                icon: this.buildFileUrl(story.category.icon),
            } : null,
            segments: story.segments.map((seg) => ({
                ...seg,
                audioFile: this.buildFileUrl(seg.audioFile),
                audio_file: this.buildFileUrl(seg.audioFile),
            })),
        };
    }

    async createStory(data: {
        title: string;
        description: string;
        level: string;
        categoryId?: number;
        thumbnail?: string;
        isLocked?: boolean;
        isActive?: boolean;
        durationSeconds?: number;
    }) {
        if (!data.title || !data.title.trim()) throw new AppError(400, 'El título de la historia es obligatorio');
        if (!data.description || !data.description.trim()) throw new AppError(400, 'La descripción es obligatoria');
        if (!data.level || !data.level.trim()) throw new AppError(400, 'El nivel es obligatorio (ej. A1, A2, B1)');

        const storyInput: any = {
            title: data.title.trim(),
            description: data.description.trim(),
            level: data.level.trim().toUpperCase(),
            durationSeconds: data.durationSeconds || 0,
            thumbnail: data.thumbnail ? this.extractStorageKey(data.thumbnail) : null,
            isLocked: data.isLocked !== undefined ? Boolean(data.isLocked) : false,
            isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
        };

        if (data.categoryId) {
            storyInput.category = { connect: { id: Number(data.categoryId) } };
        }

        return adminStoryRepository.create(storyInput);
    }

    async updateStory(id: number, data: {
        title?: string;
        description?: string;
        level?: string;
        categoryId?: number | null;
        thumbnail?: string | null;
        isLocked?: boolean;
        isActive?: boolean;
        durationSeconds?: number;
    }) {
        const story = await adminStoryRepository.findById(id);
        if (!story) throw new AppError(404, 'Historia no encontrada');

        const updatePayload: any = {};

        if (data.title !== undefined) {
            if (!data.title.trim()) throw new AppError(400, 'El título no puede estar vacío');
            updatePayload.title = data.title.trim();
        }

        if (data.description !== undefined) {
            if (!data.description.trim()) throw new AppError(400, 'La descripción no puede estar vacía');
            updatePayload.description = data.description.trim();
        }

        if (data.level !== undefined) {
            if (!data.level.trim()) throw new AppError(400, 'El nivel no puede estar vacío');
            updatePayload.level = data.level.trim().toUpperCase();
        }

        if (data.thumbnail !== undefined) {
            updatePayload.thumbnail = data.thumbnail ? this.extractStorageKey(data.thumbnail) : null;
        }

        if (data.isLocked !== undefined) {
            updatePayload.isLocked = Boolean(data.isLocked);
        }

        if (data.isActive !== undefined) {
            updatePayload.isActive = Boolean(data.isActive);
        }

        if (data.durationSeconds !== undefined) {
            updatePayload.durationSeconds = Number(data.durationSeconds);
        }

        if (data.categoryId !== undefined) {
            if (data.categoryId === null) {
                updatePayload.category = { disconnect: true };
            } else {
                updatePayload.category = { connect: { id: Number(data.categoryId) } };
            }
        }

        return adminStoryRepository.update(id, updatePayload);
    }

    async deleteStory(id: number) {
        const story = await adminStoryRepository.findById(id);
        if (!story) throw new AppError(404, 'Historia no encontrada');

        return adminStoryRepository.delete(id);
    }

    // --- SEGMENTOS ---

    async listSegments(storyId: number) {
        const story = await adminStoryRepository.findById(storyId);
        if (!story) throw new AppError(404, 'Historia no encontrada');

        const segments = await adminStoryRepository.findSegmentsByStoryId(storyId);
        return segments.map((seg) => ({
            ...seg,
            audioFile: this.buildFileUrl(seg.audioFile),
            audio_file: this.buildFileUrl(seg.audioFile),
        }));
    }

    async createSegment(
        storyId: number,
        data: {
            order?: number;
            avatarId?: number;
            position?: string;
            englishText: string;
            spanishTranslation: string;
            durationSeconds?: number;
            audioUrl?: string;
            audioFile?: string;
            showEnglish?: boolean;
            showTranslation?: boolean;
            showAudioControls?: boolean;
        },
        file?: Express.Multer.File
    ) {
        const story = await adminStoryRepository.findById(storyId);
        if (!story) throw new AppError(404, 'Historia no encontrada');

        if (!data.englishText || !data.englishText.trim()) {
            throw new AppError(400, 'El texto en inglés es obligatorio');
        }
        if (!data.spanishTranslation || !data.spanishTranslation.trim()) {
            throw new AppError(400, 'La traducción en español es obligatoria');
        }

        // Resolución del audio: Archivo subido o URL directa (extrayendo la clave relativa)
        const finalAudioPath = await this.resolveAudioFile(file, data.audioUrl || data.audioFile);
        if (!finalAudioPath) {
            throw new AppError(400, 'Debe adjuntar un archivo de audio o ingresar una URL de audio de Cloudflare R2');
        }

        const order = data.order !== undefined && data.order !== null && !isNaN(Number(data.order)) && Number(data.order) >= 0
            ? Number(data.order)
            : await adminStoryRepository.getNextOrder(storyId);

        const durationSeconds = data.durationSeconds ? Number(data.durationSeconds) : 0;

        const segmentInput: any = {
            story: { connect: { id: storyId } },
            order,
            position: data.position || 'left',
            englishText: data.englishText.trim(),
            spanishTranslation: data.spanishTranslation.trim(),
            audioFile: finalAudioPath,
            durationSeconds,
            showEnglish: data.showEnglish !== undefined ? Boolean(data.showEnglish) : true,
            showTranslation: data.showTranslation !== undefined ? Boolean(data.showTranslation) : true,
            showAudioControls: data.showAudioControls !== undefined ? Boolean(data.showAudioControls) : true,
        };

        if (data.avatarId) {
            segmentInput.avatar = { connect: { id: Number(data.avatarId) } };
        }

        const newSegment = await adminStoryRepository.createSegment(segmentInput);

        // Recalcular la duración total de la historia
        await adminStoryRepository.recalculateStoryDuration(storyId);

        return {
            ...newSegment,
            audioFile: this.buildFileUrl(newSegment.audioFile),
            audio_file: this.buildFileUrl(newSegment.audioFile),
        };
    }

    async updateSegment(
        storyId: number,
        segmentId: number,
        data: {
            order?: number;
            avatarId?: number | null;
            position?: string;
            englishText?: string;
            spanishTranslation?: string;
            durationSeconds?: number;
            audioUrl?: string;
            audioFile?: string;
            showEnglish?: boolean;
            showTranslation?: boolean;
            showAudioControls?: boolean;
        },
        file?: Express.Multer.File
    ) {
        const segment = await adminStoryRepository.findSegmentById(segmentId);
        if (!segment || segment.storyId !== storyId) {
            throw new AppError(404, 'Segmento no encontrado en esta historia');
        }

        const updatePayload: any = {};

        if (data.englishText !== undefined) updatePayload.englishText = data.englishText.trim();
        if (data.spanishTranslation !== undefined) updatePayload.spanishTranslation = data.spanishTranslation.trim();
        if (data.position !== undefined) updatePayload.position = data.position;
        if (data.order !== undefined) updatePayload.order = Number(data.order);
        if (data.durationSeconds !== undefined) updatePayload.durationSeconds = Number(data.durationSeconds);
        if (data.showEnglish !== undefined) updatePayload.showEnglish = Boolean(data.showEnglish);
        if (data.showTranslation !== undefined) updatePayload.showTranslation = Boolean(data.showTranslation);
        if (data.showAudioControls !== undefined) updatePayload.showAudioControls = Boolean(data.showAudioControls);

        const resolvedAudio = await this.resolveAudioFile(file, data.audioUrl || data.audioFile);
        if (resolvedAudio) {
            updatePayload.audioFile = resolvedAudio;
        }

        if (data.avatarId !== undefined) {
            if (data.avatarId === null) {
                updatePayload.avatar = { disconnect: true };
            } else {
                updatePayload.avatar = { connect: { id: Number(data.avatarId) } };
            }
        }

        const updated = await adminStoryRepository.updateSegment(segmentId, updatePayload);

        // Recalcular duración total
        await adminStoryRepository.recalculateStoryDuration(storyId);

        return {
            ...updated,
            audioFile: this.buildFileUrl(updated.audioFile),
            audio_file: this.buildFileUrl(updated.audioFile),
        };
    }

    async deleteSegment(storyId: number, segmentId: number) {
        const segment = await adminStoryRepository.findSegmentById(segmentId);
        if (!segment || segment.storyId !== storyId) {
            throw new AppError(404, 'Segmento no encontrado en esta historia');
        }

        await adminStoryRepository.deleteSegment(segmentId);
        await adminStoryRepository.recalculateStoryDuration(storyId);

        return { success: true };
    }

    async searchSegments(filters: {
        avatarId?: number;
        storyId?: number;
        search?: string;
        exactText?: string;
        limit?: number;
        page?: number;
    }) {
        const result = await adminStoryRepository.searchSegments(filters);

        return {
            total: result.total,
            page: result.page,
            limit: result.limit,
            segments: result.segments.map((seg) => ({
                ...seg,
                audioFile: this.buildFileUrl(seg.audioFile),
                audio_file: this.buildFileUrl(seg.audioFile),
            })),
        };
    }
}

export default new AdminStoryService();
