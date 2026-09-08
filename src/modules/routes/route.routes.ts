import { Router } from 'express';
import routeController from './route.controller';
import { authGuard } from '../../shared/middlewares/authGuard';

const router = Router();

// Rutas de usuario para Learning Paths (Rutas de Aprendizaje)

// 1. Mis rutas inscritas (con progreso y siguiente historia) - Requiere Token
router.get('/my', authGuard as any, routeController.getMyRoutes);

// 2. Listar todas las rutas activas (público / enriquecido si envía token)
router.get('/', routeController.list);

// 3. Detalle de una ruta con historias en orden (público / enriquecido con progreso si envía token)
router.get('/:id', routeController.getById);

// 4. Inscribirse a una ruta - Requiere Token
router.post('/:id/enroll', authGuard as any, routeController.enroll);

// 5. Desinscribirse de una ruta - Requiere Token
router.delete('/:id/enroll', authGuard as any, routeController.unenroll);

export default router;
