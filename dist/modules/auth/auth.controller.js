"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const auth_service_1 = __importDefault(require("./auth.service"));
class AuthController {
    async register(req, res, next) {
        try {
            const { email, username, password, firstName, first_name, lastName, last_name } = req.body;
            const user = await auth_service_1.default.register({
                email,
                username,
                password,
                firstName: firstName || first_name || '',
                lastName: lastName || last_name || '',
            });
            res.status(201).json({
                status: 'success',
                message: 'Usuario registrado exitosamente',
                user,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async login(req, res, next) {
        try {
            const { email, username, password } = req.body;
            const identifier = email || username;
            if (!identifier || !password) {
                res.status(400).json({
                    status: 'error',
                    message: 'Correo/usuario y contraseña son requeridos',
                });
                return;
            }
            const data = await auth_service_1.default.login(identifier, password);
            res.status(200).json({
                status: 'success',
                token: data.token,
                access: data.access,
                user: data.user,
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.default = new AuthController();
//# sourceMappingURL=auth.controller.js.map