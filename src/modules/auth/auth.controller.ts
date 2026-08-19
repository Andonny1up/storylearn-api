import { Request, Response, NextFunction } from 'express';
import authService from './auth.service';

class AuthController {
    async register(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { email, username, password, firstName, first_name, lastName, last_name } = req.body;
            const user = await authService.register({
                email,
                username,
                password,
                firstName: firstName || first_name || '',
                lastName: lastName || last_name || '',
            });
            res.status(201).json({
                status: 'success',
                message: 'Usuario registrado exitosamente',
                user,
            });
        } catch (error) {
            next(error);
        }
    }

    async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { email, password } = req.body;
            const data = await authService.login(email, password);
            res.status(200).json({
                status: 'success',
                token: data.token,
                user: data.user,
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new AuthController();
