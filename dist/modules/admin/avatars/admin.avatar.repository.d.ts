import { Avatar, Prisma } from '@prisma/client';
declare class AdminAvatarRepository {
    findAll(): Promise<(Avatar & {
        _count: {
            segments: number;
        };
    })[]>;
    findById(id: number): Promise<Avatar | null>;
    findByName(name: string): Promise<Avatar | null>;
    create(data: Prisma.AvatarCreateInput): Promise<Avatar>;
    update(id: number, data: Prisma.AvatarUpdateInput): Promise<Avatar>;
    delete(id: number): Promise<Avatar>;
}
declare const _default: AdminAvatarRepository;
export default _default;
//# sourceMappingURL=admin.avatar.repository.d.ts.map