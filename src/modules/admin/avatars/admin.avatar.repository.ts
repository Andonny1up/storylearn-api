import { prisma } from '../../../config/database';
import { Avatar, Prisma } from '@prisma/client';

class AdminAvatarRepository {
    async findAll(): Promise<(Avatar & { _count: { segments: number } })[]> {
        return prisma.avatar.findMany({
            include: {
                _count: {
                    select: { segments: true },
                },
            },
            orderBy: { name: 'asc' },
        });
    }

    async findById(id: number): Promise<Avatar | null> {
        return prisma.avatar.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { segments: true },
                },
            },
        });
    }

    async findByName(name: string): Promise<Avatar | null> {
        return prisma.avatar.findUnique({
            where: { name },
        });
    }

    async create(data: Prisma.AvatarCreateInput): Promise<Avatar> {
        return prisma.avatar.create({ data });
    }

    async update(id: number, data: Prisma.AvatarUpdateInput): Promise<Avatar> {
        return prisma.avatar.update({
            where: { id },
            data,
        });
    }

    async delete(id: number): Promise<Avatar> {
        return prisma.avatar.delete({
            where: { id },
        });
    }
}

export default new AdminAvatarRepository();
