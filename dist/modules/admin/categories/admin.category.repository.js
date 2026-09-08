"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../../../config/database");
class AdminCategoryRepository {
    async findAll() {
        return database_1.prisma.category.findMany({
            include: {
                _count: {
                    select: { stories: true },
                },
            },
            orderBy: { name: 'asc' },
        });
    }
    async findById(id) {
        return database_1.prisma.category.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { stories: true },
                },
            },
        });
    }
    async findBySlug(slug) {
        return database_1.prisma.category.findUnique({
            where: { slug },
        });
    }
    async findByName(name) {
        return database_1.prisma.category.findUnique({
            where: { name },
        });
    }
    async create(data) {
        return database_1.prisma.category.create({ data });
    }
    async update(id, data) {
        return database_1.prisma.category.update({
            where: { id },
            data,
        });
    }
    async delete(id) {
        return database_1.prisma.category.delete({
            where: { id },
        });
    }
}
exports.default = new AdminCategoryRepository();
//# sourceMappingURL=admin.category.repository.js.map