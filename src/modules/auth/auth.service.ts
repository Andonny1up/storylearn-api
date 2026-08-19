import userRepository from '../users/user.repository';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import envs from '../../config/env';
import AppError from '../../shared/errors/AppError';
import { User, Prisma } from '@prisma/client';

class AuthService {
    async register(data: Prisma.UserCreateInput): Promise<Omit<User, 'password'>> {
        const existingEmail = await userRepository.findByEmail(data.email);
        if (existingEmail) {
            throw new AppError(400, 'El correo ya está registrado');
        }

        const hashedPassword = await bcrypt.hash(data.password, 10);
        
        const newUser = await userRepository.create({
            ...data,
            password: hashedPassword,
        });

        const { password, ...userWithoutPassword } = newUser;
        return userWithoutPassword;
    }

    async login(email: string, passwordPlain: string): Promise<{ token: string; user: Omit<User, 'password'> }> {
        const user = await userRepository.findByEmail(email);
        if (!user) {
            throw new AppError(401, 'Credenciales incorrectas');
        }

        const isValidPassword = await bcrypt.compare(passwordPlain, user.password);
        if (!isValidPassword) {
            throw new AppError(401, 'Credenciales incorrectas');
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email },
            envs.JWT_SECRET as string,
            { expiresIn: envs.JWT_EXPIRES_IN as any }
        );

        const { password, ...userWithoutPassword } = user;
        return { token, user: userWithoutPassword };
    }
}

export default new AuthService();
