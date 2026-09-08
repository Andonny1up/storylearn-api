"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../../../config/database");
class AdminAvatarRepository {
    async findAll() {
        return database_1.prisma.avatar.findMany({
            include: {
                _count: {
                    select: { segments: true },
                },
            },
            orderBy: { name: 'asc' },
        });
    }
    async findById(id) {
        return database_1.prisma.avatar.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { segments: true },
                },
            },
        });
    }
    async findByName(name) {
        return database_1.prisma.avatar.findUnique({
            where: { name },
        });
    }
    async create(data) {
        return database_1.prisma.avatar.create({ data });
    }
    async update(id, data) {
        return database_1.prisma.avatar.update({
            where: { id },
            data,
        });
    }
    async delete(id) {
        return database_1.prisma.avatar.delete({
            where: { id },
        });
    }
}
exports.default = new AdminAvatarRepository();
//# sourceMappingURL=admin.avatar.repository.js.map