import { Router } from 'express';
import subscriptionController from './subscription.controller';
import { authGuard, optionalAuthGuard } from '../../shared/middlewares/authGuard';

const router = Router();

// Rutas públicas (si hay token válido, inyecta user_id/email en checkoutUrl)
router.get('/plans', optionalAuthGuard as any, subscriptionController.listPlans as any);

// Rutas privadas (requieren autenticación)
router.use(authGuard as any);

router.get('/my-subscription', subscriptionController.getMySubscription as any);
router.post('/cancel', subscriptionController.cancel as any);

// Endpoints heredados deshabilitados por seguridad (solo Gumroad Webhook / Admin activan Pro)
router.post('/create-subscription', subscriptionController.blockDirectSelfActivation as any);
router.post('/renew', subscriptionController.blockDirectSelfActivation as any);

export default router;
