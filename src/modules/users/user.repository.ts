import { prisma } from "../../config/database";
import { User, Prisma } from "@prisma/client";

class UserRepository {
    async findByEmail(email: string): Promise<User | null> {
        return prisma.user.findUnique({ where: { email } })
    }

    async findById(id: number): Promise<User | null> {
        return prisma.user.findUnique({ where: { id } })
    }

    async create(data: Prisma.UserCreateInput): Promise<User> {
        return prisma.user.create({ data });
    }

    async update(id: number, data: Prisma.UserUpdateInput): Promise<User> {
        return prisma.user.update({ where: { id }, data });
    }

}

export default new UserRepository();