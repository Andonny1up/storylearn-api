import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../shared/middlewares/authGuard';
import userService from './user.service';

class UserController {
    async getMe(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user!.id;
            const user = await userService.getUserProfile(userId);
            res.status(200).json({
                status: 'success',
                user,
            });
        } catch (error) {
            next(error);
        }
    }

    async updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user!.id;
            const { email, username } = req.body;
            const user = await userService.updateProfile(userId, { email, username });
            res.status(200).json({
                status: 'success',
                user,
            });
        } catch (error) {
            next(error);
        }
    }

    async changePassword(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user!.id;
            const { oldPassword, newPassword } = req.body;
            await userService.changePassword(userId, oldPassword, newPassword);
            res.status(200).json({
                status: 'success',
                message: 'Contraseña cambiada exitosamente',
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new UserController();
