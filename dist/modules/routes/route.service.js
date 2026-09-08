"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const route_repository_1 = __importDefault(require("./route.repository"));
const AppError_1 = __importDefault(require("../../shared/errors/AppError"));
class RouteService {
    async listActiveRoutes(userId) {
        const routes = await route_repository_1.default.findAllActive();
        let userEnrollmentsSet = new Set();
        if (userId) {
            const userPaths = await route_repository_1.default.findUserEnrolledPaths(userId);
            userEnrollmentsSet = new Set(userPaths.map((up) => up.pathId));
        }
        return routes.map((r) => {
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
        });
    }
    async getRouteDetail(id, userId) {
        const route = await route_repository_1.default.findById(id);
        if (!route || !route.isActive) {
            throw new AppError_1.default(404, 'Ruta de aprendizaje no encontrada.');
        }
        let isEnrolled = false;
        let completedCount = 0;
        const totalStories = route.stories.length;
        // Si el usuario está autenticado, verificar progreso de cada historia
        let progressMap = new Map();
        if (userId) {
            const enrollment = await route_repository_1.default.findUserEnrollment(userId, id);
            isEnrolled = Boolean(enrollment);
            const storyIds = route.stories.map((s) => s.storyId);
            const progressList = await route_repository_1.default.getUserProgressForStories(userId, storyIds);
            for (const p of progressList) {
                progressMap.set(p.storyId, {
                    completed: p.completed,
                    currentSegment: p.currentSegment,
                    timesPlayed: p.timesPlayed,
                });
            }
        }
        let nextStory = null;
        const storiesWithProgress = route.stories.map((s) => {
            const prog = progressMap.get(s.storyId);
            const isCompleted = prog?.completed ?? false;
            if (isCompleted) {
                completedCount++;
            }
            else if (!nextStory && s.story) {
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
    async enrollUser(userId, pathId) {
        const route = await route_repository_1.default.findById(pathId);
        if (!route || !route.isActive) {
            throw new AppError_1.default(404, 'Ruta de aprendizaje no encontrada.');
        }
        const existing = await route_repository_1.default.findUserEnrollment(userId, pathId);
        if (existing) {
            throw new AppError_1.default(400, 'Ya estás inscrito en esta ruta de aprendizaje.');
        }
        const enrollment = await route_repository_1.default.enrollUser(userId, pathId);
        return {
            message: 'Inscripción a la ruta realizada exitosamente.',
            pathId: enrollment.pathId,
            enrolledAt: enrollment.enrolledAt,
        };
    }
    async unenrollUser(userId, pathId) {
        const existing = await route_repository_1.default.findUserEnrollment(userId, pathId);
        if (!existing) {
            throw new AppError_1.default(400, 'No te encuentras inscrito en esta ruta de aprendizaje.');
        }
        await route_repository_1.default.unenrollUser(userId, pathId);
        return {
            message: 'Te has desinscrito de la ruta exitosamente.',
        };
    }
    async getMyEnrolledRoutes(userId) {
        const userPaths = await route_repository_1.default.findUserEnrolledPaths(userId);
        // Recolectar todas las story IDs de todas las rutas inscritas
        const allStoryIds = [];
        for (const up of userPaths) {
            for (const s of up.path.stories) {
                if (s.story) {
                    allStoryIds.push(s.story.id);
                }
            }
        }
        // Consultar el progreso de todas esas historias en una sola query
        const progressList = await route_repository_1.default.getUserProgressForStories(userId, allStoryIds);
        const progressMap = new Map();
        for (const p of progressList) {
            progressMap.set(p.storyId, p.completed);
        }
        return userPaths.map((up) => {
            const totalStories = up.path.stories.length;
            let completedStories = 0;
            let nextStory = null;
            for (const s of up.path.stories) {
                if (!s.story)
                    continue;
                const isCompleted = progressMap.get(s.story.id) ?? false;
                if (isCompleted) {
                    completedStories++;
                }
                else if (!nextStory) {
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
exports.default = new RouteService();
//# sourceMappingURL=route.service.js.map