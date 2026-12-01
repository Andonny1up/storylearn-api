import { Router } from 'express';
import progressController from './progress.controller';
import { authGuard } from '../../shared/middlewares/authGuard';

const router = Router();

// Todas las rutas de progreso requieren autenticación
router.use(authGuard as any);

router.get('/', progressController.listProgress as any);
router.get('/rank', progressController.getMyRank as any);
router.post('/', progressController.upsertProgress as any);
router.post('/mark-completed-by-id', progressController.markCompletedByStoryId as any);
router.post('/award-xp', progressController.awardPracticeXp as any);
router.patch('/:id/update-segment', progressController.updateSegment as any);
router.patch('/:id/mark-completed', progressController.markCompleted as any);

export default router;
