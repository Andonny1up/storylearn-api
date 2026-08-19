import { Router } from 'express';
import subscriptionController from './subscription.controller';
import { authGuard } from '../../shared/middlewares/authGuard';

const router = Router();

// Rutas públicas
router.get('/plans', subscriptionController.listPlans);

// Rutas privadas (requieren autenticación)
router.use(authGuard as any);

router.get('/my-subscription', subscriptionController.getMySubscription as any);
router.post('/create-subscription', subscriptionController.createSubscription as any);
router.post('/renew', subscriptionController.renew as any);
router.post('/cancel', subscriptionController.cancel as any);

export default router;
