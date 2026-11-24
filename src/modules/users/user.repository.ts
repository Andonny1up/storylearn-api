import { prisma } from "../../config/database";
import { User, Prisma } from "@prisma/client";

const subscriptionInclude = {
    subscription: {
        include: { plan: true },
    },
} as const;

class UserRepository {
    async findByEmail(email: string) {
        return prisma.user.findUnique({
            where: { email },
            include: subscriptionInclude,
        });
    }

    async findById(id: number) {
        return prisma.user.findUnique({
            where: { id },
            include: subscriptionInclude,
        });
    }

    async findByGoogleId(googleId: string) {
        return prisma.user.findUnique({
            where: { googleId },
            include: subscriptionInclude,
        });
    }

    async findByVerificationToken(token: string) {
        return prisma.user.findFirst({
            where: { verificationToken: token },
            include: subscriptionInclude,
        });
    }

    async findByResetPasswordToken(token: string) {
        return prisma.user.findFirst({
            where: {
                resetPasswordToken: token,
                resetPasswordExpires: { gt: new Date() },
            },
            include: subscriptionInclude,
        });
    }

    async findByEmailOrUsername(identifier: string) {
        return prisma.user.findFirst({
            where: {
                OR: [
                    { email: identifier },
                    { username: identifier },
                ],
            },
            include: subscriptionInclude,
        });
    }

    async create(data: Prisma.UserCreateInput) {
        return prisma.user.create({ data });
    }

    async update(id: number, data: Prisma.UserUpdateInput) {
        return prisma.user.update({ where: { id }, data });
    }

    async delete(id: number) {
        return prisma.user.delete({ where: { id } });
    }
}

export default new UserRepository();