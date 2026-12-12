import routeRepository from './route.repository';
import AppError from '../../shared/errors/AppError';

const CEFR_LEVEL_ORDER: Record<string, number> = {
    A1: 1,
    A2: 2,
    B1: 3,
    B2: 4,
    C1: 5,
    C2: 6,
};

function compareByCefrLevel<T extends { level: string; id: number }>(a: T, b: T): number {
    const rankA = CEFR_LEVEL_ORDER[a.level?.toUpperCase()] ?? 99;
    const rankB = CEFR_LEVEL_ORDER[b.level?.toUpperCase()] ?? 99;
    if (rankA !== rankB) return rankA - rankB;
    return a.id - b.id;
}

class RouteService {
    async listActiveRoutes(userId?: number) {
        const routes = await routeRepository.findAllActive();

        let userEnrollmentsSet = new Set<number>();
        if (userId) {
            const userPaths = await routeRepository.findUserEnrolledPaths(userId);
            userEnrollmentsSet = new Set(userPaths.map((up) => up.pathId));
        }

        return routes
            .map((r) => {
                const isEnrolled = userId ? userEnrollmentsSet.has(r.id) : false;
                return {
                    id: r.id,
                    title: r.title,
                    description: r.description,
                    level: r.level,
                    thumbnail: r.thumbnail,
                    storiesCount: r._count.stories,
                    stories_count: r._count.stories,
                    enrolledCount: r._count.enrollments,
                    enrolled_count: r._count.enrollments,
                    isEnrolled,
                    is_enrolled: isEnrolled,
                    createdAt: r.createdAt,
                };
            })
            .sort(compareByCefrLevel);
    }

    async getRouteDetail(id: number, userId?: number) {
        const route = await routeRepository.findById(id);
        if (!route || !route.isActive) {
            throw new AppError(404, 'Ruta de aprendizaje no encontrada.');
        }

        let isEnrolled = false;
        let completedCount = 0;
        const totalStories = route.stories.length;

        // Si el usuario está autenticado, verificar progreso de cada historia
        let progressMap = new Map<number, { completed: boolean; currentSegment: number; timesPlayed: number }>();
        if (userId) {
            const enrollment = await routeRepository.findUserEnrollment(userId, id);
            isEnrolled = Boolean(enrollment);

            const storyIds = route.stories.map((s) => s.storyId);
            const progressList = await routeRepository.getUserProgressForStories(userId, storyIds);
            for (const p of progressList) {
                progressMap.set(p.storyId, {
                    completed: p.completed,
                    currentSegment: p.currentSegment,
                    timesPlayed: p.timesPlayed,
                });
            }
        }

        let nextStory: any = null;

        const storiesWithProgress = route.stories.map((s) => {
            const prog = progressMap.get(s.storyId);
            const isCompleted = prog?.completed ?? false;
            if (isCompleted) {
                completedCount++;
            } else if (!nextStory && s.story) {
                // La primera historia no completada es la sugerida como siguiente
                nextStory = {
                    id: s.story.id,
                    order: s.order,
                    title: s.story.title,
                    level: s.story.level,
                    isLocked: s.story.isLocked,
                };
            }

            return {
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
                          category: s.story.category,
                      }
                    : null,
                progress: {
                    completed: isCompleted,
                    currentSegment: prog?.currentSegment ?? 0,
                    current_segment: prog?.currentSegment ?? 0,
                    timesPlayed: prog?.timesPlayed ?? 0,
                    times_played: prog?.timesPlayed ?? 0,
                },
            };
        });

        const progressPercentage = totalStories > 0 ? Math.round((completedCount / totalStories) * 100) : 0;

        return {
            id: route.id,
            title: route.title,
            description: route.description,
            level: route.level,
            thumbnail: route.thumbnail,
            isEnrolled,
            is_enrolled: isEnrolled,
            totalStories,
            total_stories: totalStories,
            completedStories: completedCount,
            completed_stories: completedCount,
            progressPercentage,
            progress_percentage: progressPercentage,
            nextStory,
            next_story: nextStory,
            stories: storiesWithProgress,
        };
    }

    async enrollUser(userId: number, pathId: number) {
        const route = await routeRepository.findById(pathId);
        if (!route || !route.isActive) {
            throw new AppError(404, 'Ruta de aprendizaje no encontrada.');
        }

        const existing = await routeRepository.findUserEnrollment(userId, pathId);
        if (existing) {
            throw new AppError(400, 'Ya estás inscrito en esta ruta de aprendizaje.');
        }

        const enrollment = await routeRepository.enrollUser(userId, pathId);
        return {
            message: 'Inscripción a la ruta realizada exitosamente.',
            pathId: enrollment.pathId,
            enrolledAt: enrollment.enrolledAt,
        };
    }

    async unenrollUser(userId: number, pathId: number) {
        const existing = await routeRepository.findUserEnrollment(userId, pathId);
        if (!existing) {
            throw new AppError(400, 'No te encuentras inscrito en esta ruta de aprendizaje.');
        }

        await routeRepository.unenrollUser(userId, pathId);
        return {
            message: 'Te has desinscrito de la ruta exitosamente.',
        };
    }

    async getMyEnrolledRoutes(userId: number) {
        const userPaths = await routeRepository.findUserEnrolledPaths(userId);

        // Recolectar todas las story IDs de todas las rutas inscritas
        const allStoryIds: number[] = [];
        for (const up of userPaths) {
            for (const s of up.path.stories) {
                if (s.story) {
                    allStoryIds.push(s.story.id);
                }
            }
        }

        // Consultar el progreso de todas esas historias en una sola query
        const progressList = await routeRepository.getUserProgressForStories(userId, allStoryIds);
        const progressMap = new Map<number, boolean>();
        for (const p of progressList) {
            progressMap.set(p.storyId, p.completed);
        }

        return userPaths.map((up) => {
            const totalStories = up.path.stories.length;
            let completedStories = 0;
            let nextStory: any = null;

            for (const s of up.path.stories) {
                if (!s.story) continue;
                const isCompleted = progressMap.get(s.story.id) ?? false;
                if (isCompleted) {
                    completedStories++;
                } else if (!nextStory) {
                    nextStory = {
                        id: s.story.id,
                        order: s.order,
                        title: s.story.title,
                        level: s.story.level,
                        isLocked: s.story.isLocked,
                        durationSeconds: s.story.durationSeconds,
                        thumbnail: s.story.thumbnail,
                    };
                }
            }

            const progressPercentage = totalStories > 0 ? Math.round((completedStories / totalStories) * 100) : 0;
            const isCompleted = totalStories > 0 && completedStories === totalStories;

            return {
                id: up.path.id,
                title: up.path.title,
                description: up.path.description,
                level: up.path.level,
                thumbnail: up.path.thumbnail,
                enrolledAt: up.enrolledAt,
                enrolled_at: up.enrolledAt,
                totalStories,
                total_stories: totalStories,
                completedStories,
                completed_stories: completedStories,
                progressPercentage,
                progress_percentage: progressPercentage,
                isCompleted,
                is_completed: isCompleted,
                nextStory,
                next_story: nextStory,
            };
        });
    }
}

export default new RouteService();
