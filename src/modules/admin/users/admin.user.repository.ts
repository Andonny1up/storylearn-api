import { prisma } from '../../../config/database';
import { User, Prisma } from '@prisma/client';

class AdminUserRepository {
    async findAll(filters: { search?: string; isActive?: boolean; isStaff?: boolean; isSuperuser?: boolean; limit?: number; offset?: number }) {
        const whereClause: Prisma.UserWhereInput = {};

        if (filters.isActive !== undefined) whereClause.isActive = filters.isActive;
        if (filters.isStaff !== undefined) whereClause.isStaff = filters.isStaff;
        if (filters.isSuperuser !== undefined) whereClause.isSuperuser = filters.isSuperuser;

        if (filters.search) {
            whereClause.OR = [
                { email: { contains: filters.search, mode: 'insensitive' } },
                { username: { contains: filters.search, mode: 'insensitive' } },
                { firstName: { contains: filters.search, mode: 'insensitive' } },
                { lastName: { contains: filters.search, mode: 'insensitive' } },
            ];
        }

        const [total, users] = await Promise.all([
            prisma.user.count({ where: whereClause }),
            prisma.user.findMany({
                where: whereClause,
                select: {
                    id: true,
                    email: true,
                    username: true,
                    firstName: true,
                    lastName: true,
                    isActive: true,
                    isStaff: true,
                    isSuperuser: true,
                    createdAt: true,
                    updatedAt: true,
                    subscription: {
                        include: {
                            plan: true,
                        },
                    },
                    _count: {
                        select: { progress: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
                take: filters.limit || 50,
                skip: filters.offset || 0,
            }),
        ]);

        return { total, users };
    }

    async findById(id: number) {
        return prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                email: true,
                username: true,
                firstName: true,
                lastName: true,
                isActive: true,
                isStaff: true,
                isSuperuser: true,
                createdAt: true,
                updatedAt: true,
                subscription: {
                    include: {
                        plan: true,
                    },
                },
                progress: {
                    include: {
                        story: {
                            select: { id: true, title: true, level: true },
                        },
                    },
                },
            },
        });
    }

    async findByEmail(email: string): Promise<User | null> {
        return prisma.user.findUnique({ where: { email } });
    }

    async findByUsername(username: string): Promise<User | null> {
        return prisma.user.findUnique({ where: { username } });
    }

    async create(data: Prisma.UserCreateInput): Promise<User> {
        return prisma.user.create({ data });
    }

    async update(id: number, data: Prisma.UserUpdateInput): Promise<User> {
        return prisma.user.update({
            where: { id },
            data,
        });
    }

    async delete(id: number): Promise<User> {
        return prisma.user.delete({
            where: { id },
        });
    }
}

export default new AdminUserRepository();
