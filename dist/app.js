"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const errorHandler_1 = __importDefault(require("./shared/middlewares/errorHandler"));
const database_1 = require("./config/database");
// Importar Rutas de Módulos
const auth_routes_1 = __importDefault(require("./modules/auth/auth.routes"));
const user_routes_1 = __importDefault(require("./modules/users/user.routes"));
const story_routes_1 = __importDefault(require("./modules/stories/story.routes"));
const progress_routes_1 = __importDefault(require("./modules/progress/progress.routes"));
const subscription_routes_1 = __importDefault(require("./modules/subscriptions/subscription.routes"));
const admin_routes_1 = __importDefault(require("./modules/admin/admin.routes"));
const route_routes_1 = __importDefault(require("./modules/routes/route.routes"));
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use((0, cors_1.default)());
// Registro de Rutas
app.use('/api/auth', auth_routes_1.default);
app.use('/api/users', user_routes_1.default);
app.use('/api/stories', story_routes_1.default);
app.use('/api/progress', progress_routes_1.default);
app.use('/api/subscriptions', subscription_routes_1.default);
app.use('/api/routes', route_routes_1.default);
app.use('/api/admin', admin_routes_1.default);
// Endpoint de Salud
app.get("/api/health", async (req, res, next) => {
    try {
        const usersCount = await database_1.prisma.user.count();
        res.json({
            status: "ok",
            database: "connected",
            usersCount
        });
    }
    catch (error) {
        console.error("Error al conectar a la base de datos:", error);
        res.status(500).json({
            status: "error",
            database: "disconnected",
        });
        next(error);
    }
});
// Middleware de Errores Global (Debe ser el último en registrarse)
app.use(errorHandler_1.default);
exports.default = app;
//# sourceMappingURL=app.js.map