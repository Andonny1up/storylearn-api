"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_repository_1 = __importDefault(require("./user.repository"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const AppError_1 = __importDefault(require("../../shared/errors/AppError"));
class UserService {
    async getUserProfile(id) {
        const user = await user_repository_1.default.findById(id);
        if (!user)
            throw new AppError_1.default(404, "Usuario no encontrado");
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
    async updateProfile(id, data) {
        await this.getUserProfile(id);
        const updatedUser = await user_repository_1.default.update(id, data);
        const { password, ...userWithoutPassword } = updatedUser;
        return userWithoutPassword;
    }
    async changePassword(id, oldPasswordPlain, newPasswordPlain) {
        const user = await user_repository_1.default.findById(id);
        if (!user)
            throw new AppError_1.default(404, "Usuario no encontrado");
        const isValidPassword = await bcryptjs_1.default.compare(oldPasswordPlain, user.password);
        if (!isValidPassword) {
            throw new AppError_1.default(400, "Contraseña actual incorrecta");
        }
        const hashedPassword = await bcryptjs_1.default.hash(newPasswordPlain, 10);
        await user_repository_1.default.update(id, { password: hashedPassword });
    }
}
exports.default = new UserService();
//# sourceMappingURL=user.service.js.map