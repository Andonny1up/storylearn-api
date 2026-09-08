"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const route_controller_1 = __importDefault(require("./route.controller"));
const authGuard_1 = require("../../shared/middlewares/authGuard");
const router = (0, express_1.Router)();
// Rutas de usuario para Learning Paths (Rutas de Aprendizaje)
// 1. Mis rutas inscritas (con progreso y siguiente historia) - Requiere Token
router.get('/my', authGuard_1.authGuard, route_controller_1.default.getMyRoutes);
// 2. Listar todas las rutas activas (público / enriquecido si envía token)
router.get('/', route_controller_1.default.list);
// 3. Detalle de una ruta con historias en orden (público / enriquecido con progreso si envía token)
router.get('/:id', route_controller_1.default.getById);
// 4. Inscribirse a una ruta - Requiere Token
router.post('/:id/enroll', authGuard_1.authGuard, route_controller_1.default.enroll);
// 5. Desinscribirse de una ruta - Requiere Token
router.delete('/:id/enroll', authGuard_1.authGuard, route_controller_1.default.unenroll);
exports.default = router;
//# sourceMappingURL=route.routes.js.map