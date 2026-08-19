import { User, Prisma } from '@prisma/client';
declare class AuthService {
    private verifyPassword;
    register(data: Prisma.UserCreateInput): Promise<Omit<User, 'password'>>;
    login(identifier: string, passwordPlain: string): Promise<{
        token: string;
        access: string;
        user: Omit<User, 'password'>;
    }>;
}
declare const _default: AuthService;
export default _default;
//# sourceMappingURL=auth.service.d.ts.map