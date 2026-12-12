import Express from 'express';
import type { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import errorHandler from './shared/middlewares/errorHandler';
import { prisma } from './config/database';

// Importar Rutas de Módulos
import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/users/user.routes';
import storyRoutes from './modules/stories/story.routes';
import progressRoutes from './modules/progress/progress.routes';
import subscriptionRoutes from './modules/subscriptions/subscription.routes';
import adminRoutes from './modules/admin/admin.routes';
import routeRoutes from './modules/routes/route.routes';
import webhookRoutes from './modules/webhooks/webhook.routes';

const app = Express();

app.use(
    Express.json({
        verify: (req: any, _res, buf) => {
            req.rawBody = buf.toString('utf8');
        },
    })
);
app.use(
    Express.urlencoded({
        extended: true,
        verify: (req: any, _res, buf) => {
            req.rawBody = buf.toString('utf8');
        },
    })
);
app.use(cors());

// Registro de Rutas
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/webhooks', webhookRoutes);

// Endpoint de Salud
app.get("/api/health", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const usersCount = await prisma.user.count();
        res.json({
            status: "ok",
            database: "connected",
            usersCount
        });
    } catch (error) {
        console.error("Error al conectar a la base de datos:", error);
        res.status(500).json({
            status: "error",
            database: "disconnected",
        });
        next(error);
    }
});

// Middleware de Errores Global (Debe ser el último en registrarse)
app.use(errorHandler);

export default app;