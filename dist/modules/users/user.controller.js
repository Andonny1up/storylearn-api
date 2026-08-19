"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_service_1 = __importDefault(require("./user.service"));
class UserController {
    async getMe(req, res, next) {
        try {
            const userId = req.user.id;
            const user = await user_service_1.default.getUserProfile(userId);
            res.status(200).json({
                status: 'success',
                user,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async updateProfile(req, res, next) {
        try {
            const userId = req.user.id;
            const { email, username, firstName, first_name, lastName, last_name } = req.body;
            const updateData = {};
            if (email !== undefined)
                updateData.email = email;
            if (username !== undefined)
                updateData.username = username;
            if (firstName !== undefined || first_name !== undefined)
                updateData.firstName = firstName || first_name;
            if (lastName !== undefined || last_name !== undefined)
                updateData.lastName = lastName || last_name;
            const user = await user_service_1.default.updateProfile(userId, updateData);
            res.status(200).json({
                status: 'success',
                user,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async changePassword(req, res, next) {
        try {
            const userId = req.user.id;
            const { oldPassword, newPassword } = req.body;
            await user_service_1.default.changePassword(userId, oldPassword, newPassword);
            res.status(200).json({
                status: 'success',
                message: 'Contraseña cambiada exitosamente',
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.default = new UserController();
//# sourceMappingURL=user.controller.js.map