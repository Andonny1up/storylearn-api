import { Router } from 'express';
import userController from './user.controller';
import { authGuard } from '../../shared/middlewares/authGuard';

const router = Router();

// Todas las rutas de usuarios requieren estar autenticadas
router.use(authGuard as any);

router.get('/me', userController.getMe as any);
router.put('/profile', userController.updateProfile as any);
router.post('/change-password', userController.changePassword as any);

export default router;
