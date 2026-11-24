import { Request, Response, NextFunction } from 'express';
import authService from './auth.service';

class AuthController {
    async register(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { email, username, password, firstName, first_name, lastName, last_name } = req.body;
            const user = await authService.register({
                email,
                username: username || (email ? email.split('@')[0] : ''),
                password,
                firstName: firstName || first_name || '',
                lastName: lastName || last_name || '',
            });
            res.status(201).json({
                status: 'success',
                message: 'Usuario registrado exitosamente. Por favor verifica tu correo electrónico.',
                user,
            });
        } catch (error) {
            next(error);
        }
    }

    async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { email, username, password } = req.body;
            const identifier = email || username;

            if (!identifier || !password) {
                res.status(400).json({
                    status: 'error',
                    message: 'Correo/usuario y contraseña son requeridos',
                });
                return;
            }

            const data = await authService.login(identifier, password);
            res.status(200).json({
                status: 'success',
                token: data.token,
                access: data.access,
                user: data.user,
            });
        } catch (error) {
            next(error);
        }
    }

    async googleLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { credential, idToken, token } = req.body;
            const googleToken = credential || idToken || token;

            const data = await authService.googleLogin(googleToken);
            res.status(200).json({
                status: 'success',
                message: 'Inicio de sesión con Google exitoso',
                token: data.token,
                access: data.access,
                user: data.user,
            });
        } catch (error) {
            next(error);
        }
    }

    async verifyEmail(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const token = (req.query.token || req.body.token) as string;
            const data = await authService.verifyEmail(token);
            res.status(200).json({
                status: 'success',
                message: 'Correo verificado exitosamente',
                token: data.token,
                access: data.access,
                user: data.user,
            });
        } catch (error) {
            next(error);
        }
    }

    async resendVerification(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { email } = req.body;
            await authService.resendVerification(email);
            res.status(200).json({
                status: 'success',
                message: 'Si el correo está registrado y pendiente de verificación, se ha enviado un nuevo enlace.',
            });
        } catch (error) {
            next(error);
        }
    }

    async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { email } = req.body;
            await authService.forgotPassword(email);
            res.status(200).json({
                status: 'success',
                message: 'Si el correo existe en nuestro sistema, recibirás un enlace para restablecer tu contraseña.',
            });
        } catch (error) {
            next(error);
        }
    }

    async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { token, password, newPassword, new_password } = req.body;
            const finalPassword = password || newPassword || new_password;

            await authService.resetPassword(token, finalPassword);
            res.status(200).json({
                status: 'success',
                message: 'Contraseña actualizada exitosamente. Ya puedes iniciar sesión.',
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new AuthController();
