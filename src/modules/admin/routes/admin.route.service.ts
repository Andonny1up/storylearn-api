import adminRouteRepository from './admin.route.repository';
import { prisma } from '../../../config/database';
import AppError from '../../../shared/errors/AppError';

interface CreateRouteDto {
    title: string;
    description?: string;
    level?: string;
    thumbnail?: string | null;
    isActive?: boolean;
}

interface UpdateRouteDto {
    title?: string;
    description?: string;
    level?: string;
    thumbnail?: string | null;
    isActive?: boolean;
}

class AdminRouteService {
    async listRoutes() {
        const routes = await adminRouteRepository.findAll();
        return routes.map((r) => ({
            id: r.id,
            title: r.title,
            description: r.description,
            level: r.level,
            thumbnail: r.thumbnail,
            isActive: r.isActive,
            is_active: r.isActive,
            storiesCount: r._count.stories,
            stories_count: r._count.stories,
            enrolledCount: r._count.enrollments,
            enrolled_count: r._count.enrollments,
            createdAt: r.createdAt,
            updatedAt: r.updatedAt,
        }));
    }

    async getRouteById(id: number) {
        const route = await adminRouteRepository.findById(id);
        if (!route) {
            throw new AppError(404, 'Ruta de aprendizaje no encontrada.');
        }

        return {
            id: route.id,
            title: route.title,
            description: route.description,
            level: route.level,
            thumbnail: route.thumbnail,
            isActive: route.isActive,
            is_active: route.isActive,
            enrolledCount: route._count?.enrollments ?? 0,
            enrolled_count: route._count?.enrollments ?? 0,
            createdAt: route.createdAt,
            updatedAt: route.updatedAt,
            stories: route.stories.map((s) => ({
                id: s.id,
                order: s.order,
                storyId: s.storyId,
                story_id: s.storyId,
                story: s.story
                    ? {
                          id: s.story.id,
                          title: s.story.title,
                          description: s.story.description,
                          level: s.story.level,
                          durationSeconds: s.story.durationSeconds,
                          duration_seconds: s.story.durationSeconds,
                          thumbnail: s.story.thumbnail,
                          isLocked: s.story.isLocked,
                          is_locked: s.story.isLocked,
                          isActive: s.story.isActive,
                          is_active: s.story.isActive,
                          category: s.story.category,
                      }
                    : null,
            })),
        };
    }

    async createRoute(dto: CreateRouteDto) {
        if (!dto.title || !dto.title.trim()) {
            throw new AppError(400, 'El título de la ruta es obligatorio.');
        }

        return adminRouteRepository.create({
            title: dto.title.trim(),
            description: dto.description?.trim() ?? '',
            level: dto.level?.trim() ?? 'A1',
            thumbnail: dto.thumbnail?.trim() || null,
            isActive: dto.isActive !== undefined ? Boolean(dto.isActive) : true,
        });
    }

    async updateRoute(id: number, dto: UpdateRouteDto) {
        await this.getRouteById(id);

        const data: any = {};
        if (dto.title !== undefined) data.title = dto.title.trim();
        if (dto.description !== undefined) data.description = dto.description.trim();
        if (dto.level !== undefined) data.level = dto.level.trim();
        if (dto.thumbnail !== undefined) data.thumbnail = dto.thumbnail ? dto.thumbnail.trim() : null;
        if (dto.isActive !== undefined) data.isActive = Boolean(dto.isActive);

        return adminRouteRepository.update(id, data);
    }

    async deleteRoute(id: number) {
        await this.getRouteById(id);
        return adminRouteRepository.delete(id);
    }

    async addStoryToRoute(pathId: number, data: { storyId: number; order?: number | undefined }) {
        await this.getRouteById(pathId);

        const story = await prisma.story.findUnique({
            where: { id: data.storyId },
        });

        if (!story) {
            throw new AppError(404, 'La historia seleccionada no existe.');
        }

        const existing = await adminRouteRepository.findStoryInPath(pathId, data.storyId);
        if (existing) {
            throw new AppError(400, 'Esta historia ya forma parte de esta ruta de aprendizaje.');
        }

        let finalOrder = data.order;
        if (finalOrder === undefined || finalOrder === null) {
            const maxOrder = await adminRouteRepository.getMaxOrder(pathId);
            finalOrder = maxOrder + 1;
        } else {
            // Si el orden fue especificado, verificar si ya existe una historia con ese orden
            const orderCollision = await prisma.learningPathStory.findUnique({
                where: {
                    pathId_order: {
                        pathId,
                        order: finalOrder,
                    },
                },
            });
            if (orderCollision) {
                // Desplazar las historias que tengan orden >= finalOrder
                await prisma.learningPathStory.updateMany({
                    where: {
                        pathId,
                        order: { gte: finalOrder },
                    },
                    data: {
                        order: { increment: 1 },
                    },
                });
            }
        }

        return adminRouteRepository.addStoryToPath(pathId, data.storyId, finalOrder);
    }

    async removeStoryFromRoute(pathId: number, storyId: number) {
        await this.getRouteById(pathId);

        const existing = await adminRouteRepository.findStoryInPath(pathId, storyId);
        if (!existing) {
            throw new AppError(404, 'La historia no se encuentra asociada a esta ruta.');
        }

        return adminRouteRepository.removeStoryFromPath(pathId, storyId);
    }

    async reorderStories(pathId: number, items: { storyId: number; order: number }[]) {
        await this.getRouteById(pathId);

        if (!Array.isArray(items) || items.length === 0) {
            throw new AppError(400, 'Debe enviar un arreglo con las historias y su nuevo orden.');
        }

        // Validar órdenes duplicados en el payload
        const orders = items.map((i) => i.order);
        if (new Set(orders).size !== orders.length) {
            throw new AppError(400, 'No puede haber órdenes duplicados en la lista de historias.');
        }

        await adminRouteRepository.reorderStories(pathId, items);
        return this.getRouteById(pathId);
    }
}

export default new AdminRouteService();
