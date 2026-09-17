"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const adminGuard_1 = require("../../shared/middlewares/adminGuard");
const upload_1 = require("../../shared/middlewares/upload");
const admin_category_controller_1 = __importDefault(require("./categories/admin.category.controller"));
const admin_avatar_controller_1 = __importDefault(require("./avatars/admin.avatar.controller"));
const admin_story_controller_1 = __importDefault(require("./stories/admin.story.controller"));
const admin_user_controller_1 = __importDefault(require("./users/admin.user.controller"));
const admin_subscription_controller_1 = __importDefault(require("./subscriptions/admin.subscription.controller"));
const admin_route_controller_1 = __importDefault(require("./routes/admin.route.controller"));
const router = (0, express_1.Router)();
// Todas las rutas bajo /api/admin requieren autenticación de administrador (is_staff o is_superuser)
router.use(adminGuard_1.adminGuard);
// ====================
// 🗂️ CATEGORÍAS
// ====================
router.get('/categories', admin_category_controller_1.default.list);
router.get('/categories/:id', admin_category_controller_1.default.getById);
router.post('/categories', admin_category_controller_1.default.create);
router.put('/categories/:id', admin_category_controller_1.default.update);
router.delete('/categories/:id', admin_category_controller_1.default.delete);
// ====================
// 🧑‍🎨 AVATARES
// ====================
router.get('/avatars', admin_avatar_controller_1.default.list);
router.get('/avatars/:id', admin_avatar_controller_1.default.getById);
router.post('/avatars', admin_avatar_controller_1.default.create);
router.put('/avatars/:id', admin_avatar_controller_1.default.update);
router.delete('/avatars/:id', admin_avatar_controller_1.default.delete);
// ====================
// 📖 HISTORIAS Y SEGMENTOS
// ====================
router.get('/stories', admin_story_controller_1.default.listStories);
router.get('/stories/:id', admin_story_controller_1.default.getStory);
router.post('/stories', admin_story_controller_1.default.createStory);
router.put('/stories/:id', admin_story_controller_1.default.updateStory);
router.delete('/stories/:id', admin_story_controller_1.default.deleteStory);
// Buscador global de segmentos (para catálogo de audios y reutilización por avatar/texto)
router.get('/segments', admin_story_controller_1.default.searchSegments);
// Segmentos de historias (upload de audio en memoria para R2 o link directo)
router.get('/stories/:id/segments', admin_story_controller_1.default.listSegments);
router.post('/stories/:id/segments', upload_1.uploadAudio.single('audio_file'), admin_story_controller_1.default.createSegment);
router.put('/stories/:id/segments/:segId', upload_1.uploadAudio.single('audio_file'), admin_story_controller_1.default.updateSegment);
router.delete('/stories/:id/segments/:segId', admin_story_controller_1.default.deleteSegment);
// ====================
// 👤 USUARIOS
// ====================
router.get('/users', admin_user_controller_1.default.list);
router.get('/users/:id', admin_user_controller_1.default.getById);
router.post('/users', admin_user_controller_1.default.create);
router.put('/users/:id', admin_user_controller_1.default.update);
router.post('/users/:id/reset-password', admin_user_controller_1.default.resetPassword);
router.delete('/users/:id', admin_user_controller_1.default.delete);
// ====================
// 💳 PLANES Y SUSCRIPCIONES
// ====================
router.get('/plans', admin_subscription_controller_1.default.listPlans);
router.get('/plans/:id', admin_subscription_controller_1.default.getPlan);
router.post('/plans', admin_subscription_controller_1.default.createPlan);
router.put('/plans/:id', admin_subscription_controller_1.default.updatePlan);
router.delete('/plans/:id', admin_subscription_controller_1.default.deletePlan);
router.get('/subscriptions', admin_subscription_controller_1.default.listSubscriptions);
router.post('/subscriptions/assign', admin_subscription_controller_1.default.assignSubscription);
router.put('/subscriptions/:id', admin_subscription_controller_1.default.updateSubscription);
// ====================
// 🗺️ RUTAS DE APRENDIZAJE (LEARNING PATHS)
// ====================
router.get('/routes', admin_route_controller_1.default.list);
router.get('/routes/:id', admin_route_controller_1.default.getById);
router.post('/routes', admin_route_controller_1.default.create);
router.put('/routes/:id', admin_route_controller_1.default.update);
router.delete('/routes/:id', admin_route_controller_1.default.delete);
// Gestión de historias dentro de una ruta
router.post('/routes/:id/stories', admin_route_controller_1.default.addStory);
router.put('/routes/:id/stories/reorder', admin_route_controller_1.default.reorderStories);
router.delete('/routes/:id/stories/:storyId', admin_route_controller_1.default.removeStory);
exports.default = router;
//# sourceMappingURL=admin.routes.js.map