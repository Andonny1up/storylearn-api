"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../../../config/database");
class AdminUserRepository {
    async findAll(filters) {
        const whereClause = {};
        if (filters.isActive !== undefined)
            whereClause.isActive = filters.isActive;
        if (filters.isStaff !== undefined)
            whereClause.isStaff = filters.isStaff;
        if (filters.isSuperuser !== undefined)
            whereClause.isSuperuser = filters.isSuperuser;
        if (filters.search) {
            whereClause.OR = [
                { email: { contains: filters.search, mode: 'insensitive' } },
                { username: { contains: filters.search, mode: 'insensitive' } },
                { firstName: { contains: filters.search, mode: 'insensitive' } },
                { lastName: { contains: filters.search, mode: 'insensitive' } },
            ];
        }
        const [total, users] = await Promise.all([
            database_1.prisma.user.count({ where: whereClause }),
            database_1.prisma.user.findMany({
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
    async findById(id) {
        return database_1.prisma.user.findUnique({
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
    async findByEmail(email) {
        return database_1.prisma.user.findUnique({ where: { email } });
    }
    async findByUsername(username) {
        return database_1.prisma.user.findUnique({ where: { username } });
    }
    async create(data) {
        return database_1.prisma.user.create({ data });
    }
    async update(id, data) {
        return database_1.prisma.user.update({
            where: { id },
            data,
        });
    }
    async delete(id) {
        return database_1.prisma.user.delete({
            where: { id },
        });
    }
}
exports.default = new AdminUserRepository();
//# sourceMappingURL=admin.user.repository.js.map