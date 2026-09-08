import { Prisma } from "@prisma/client";
declare class UserService {
    getUserProfile(id: number): Promise<any>;
    updateProfile(id: number, data: Prisma.UserUpdateInput): Promise<any>;
    changePassword(id: number, oldPasswordPlain: string, newPasswordPlain: string): Promise<void>;
}
declare const _default: UserService;
export default _default;
//# sourceMappingURL=user.service.d.ts.map