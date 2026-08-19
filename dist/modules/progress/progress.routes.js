"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const progress_controller_1 = __importDefault(require("./progress.controller"));
const authGuard_1 = require("../../shared/middlewares/authGuard");
const router = (0, express_1.Router)();
// Todas las rutas de progreso requieren autenticación
router.use(authGuard_1.authGuard);
router.get('/', progress_controller_1.default.listProgress);
router.post('/', progress_controller_1.default.upsertProgress);
router.post('/mark-completed-by-id', progress_controller_1.default.markCompletedByStoryId);
router.patch('/:id/update-segment', progress_controller_1.default.updateSegment);
router.patch('/:id/mark-completed', progress_controller_1.default.markCompleted);
exports.default = router;
//# sourceMappingURL=progress.routes.js.map