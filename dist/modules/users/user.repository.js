"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../../config/database");
const subscriptionInclude = {
    subscription: {
        include: { plan: true },
    },
};
class UserRepository {
    async findByEmail(email) {
        return database_1.prisma.user.findUnique({
            where: { email },
            include: subscriptionInclude,
        });
    }
    async findById(id) {
        return database_1.prisma.user.findUnique({
            where: { id },
            include: subscriptionInclude,
        });
    }
    async findByEmailOrUsername(identifier) {
        return database_1.prisma.user.findFirst({
            where: {
                OR: [
                    { email: identifier },
                    { username: identifier },
                ],
            },
            include: subscriptionInclude,
        });
    }
    async create(data) {
        return database_1.prisma.user.create({ data });
    }
    async update(id, data) {
        return database_1.prisma.user.update({ where: { id }, data });
    }
}
exports.default = new UserRepository();
//# sourceMappingURL=user.repository.js.map