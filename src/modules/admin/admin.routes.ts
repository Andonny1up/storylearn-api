import { Router } from 'express';
import { adminGuard } from '../../shared/middlewares/adminGuard';
import { uploadAudio } from '../../shared/middlewares/upload';

import adminCategoryController from './categories/admin.category.controller';
import adminAvatarController from './avatars/admin.avatar.controller';
import adminStoryController from './stories/admin.story.controller';
import adminUserController from './users/admin.user.controller';
import adminSubscriptionController from './subscriptions/admin.subscription.controller';

const router = Router();

// Todas las rutas bajo /api/admin requieren autenticación de administrador (is_staff o is_superuser)
router.use(adminGuard);

// ====================
// 🗂️ CATEGORÍAS
// ====================
router.get('/categories', adminCategoryController.list);
router.get('/categories/:id', adminCategoryController.getById);
router.post('/categories', adminCategoryController.create);
router.put('/categories/:id', adminCategoryController.update);
router.delete('/categories/:id', adminCategoryController.delete);

// ====================
// 🧑‍🎨 AVATARES
// ====================
router.get('/avatars', adminAvatarController.list);
router.get('/avatars/:id', adminAvatarController.getById);
router.post('/avatars', adminAvatarController.create);
router.put('/avatars/:id', adminAvatarController.update);
router.delete('/avatars/:id', adminAvatarController.delete);

// ====================
// 📖 HISTORIAS Y SEGMENTOS
// ====================
router.get('/stories', adminStoryController.listStories);
router.get('/stories/:id', adminStoryController.getStory);
router.post('/stories', adminStoryController.createStory);
router.put('/stories/:id', adminStoryController.updateStory);
router.delete('/stories/:id', adminStoryController.deleteStory);

// Segmentos de historias (upload de audio en memoria para R2 o link directo)
router.get('/stories/:id/segments', adminStoryController.listSegments);
router.post('/stories/:id/segments', uploadAudio.single('audio_file'), adminStoryController.createSegment);
router.put('/stories/:id/segments/:segId', uploadAudio.single('audio_file'), adminStoryController.updateSegment);
router.delete('/stories/:id/segments/:segId', adminStoryController.deleteSegment);

// ====================
// 👤 USUARIOS
// ====================
router.get('/users', adminUserController.list);
router.get('/users/:id', adminUserController.getById);
router.post('/users', adminUserController.create);
router.put('/users/:id', adminUserController.update);
router.post('/users/:id/reset-password', adminUserController.resetPassword);
router.delete('/users/:id', adminUserController.delete);

// ====================
// 💳 PLANES Y SUSCRIPCIONES
// ====================
router.get('/plans', adminSubscriptionController.listPlans);
router.get('/plans/:id', adminSubscriptionController.getPlan);
router.post('/plans', adminSubscriptionController.createPlan);
router.put('/plans/:id', adminSubscriptionController.updatePlan);
router.delete('/plans/:id', adminSubscriptionController.deletePlan);

router.get('/subscriptions', adminSubscriptionController.listSubscriptions);
router.post('/subscriptions/assign', adminSubscriptionController.assignSubscription);
router.put('/subscriptions/:id', adminSubscriptionController.updateSubscription);

export default router;
