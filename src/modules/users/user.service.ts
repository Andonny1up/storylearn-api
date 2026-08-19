import userRepository from "./user.repository";
import { User, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import AppError from "../../shared/errors/AppError";

class UserService {
    async getUserProfile(id: number): Promise<Omit<User, 'password'>> {
        const user = await userRepository.findById(id);
        if (!user) throw new AppError(404, "Usuario no encontrado");
        
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }

    async updateProfile(id: number, data: Prisma.UserUpdateInput): Promise<Omit<User, 'password'>> {
        await this.getUserProfile(id);

        const updatedUser = await userRepository.update(id, data);
        const { password, ...userWithoutPassword } = updatedUser;
        return userWithoutPassword;
    }

    async changePassword(id: number, oldPasswordPlain: string, newPasswordPlain: string): Promise<void> {
        const user = await userRepository.findById(id);
        if (!user) throw new AppError(404, "Usuario no encontrado");

        const isValidPassword = await bcrypt.compare(oldPasswordPlain, user.password);
        if (!isValidPassword) {
            throw new AppError(400, "Contraseña actual incorrecta");
        }

        const hashedPassword = await bcrypt.hash(newPasswordPlain, 10);
        await userRepository.update(id, { password: hashedPassword });
    }
}

export default new UserService();