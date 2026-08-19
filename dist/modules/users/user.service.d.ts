import { User, Prisma } from "@prisma/client";
declare class UserService {
    getUserProfile(id: number): Promise<Omit<User, 'password'>>;
    updateProfile(id: number, data: Prisma.UserUpdateInput): Promise<Omit<User, 'password'>>;
    changePassword(id: number, oldPasswordPlain: string, newPasswordPlain: string): Promise<void>;
}
declare const _default: UserService;
export default _default;
//# sourceMappingURL=user.service.d.ts.map