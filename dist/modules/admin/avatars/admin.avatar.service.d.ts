declare class AdminAvatarService {
    listAvatars(): Promise<({
        id: number;
        name: string;
        description: string;
        createdAt: Date;
    } & {
        _count: {
            segments: number;
        };
    })[]>;
    getAvatarById(id: number): Promise<{
        id: number;
        name: string;
        description: string;
        createdAt: Date;
    }>;
    createAvatar(data: {
        name: string;
        description?: string;
    }): Promise<{
        id: number;
        name: string;
        description: string;
        createdAt: Date;
    }>;
    updateAvatar(id: number, data: {
        name?: string;
        description?: string;
    }): Promise<{
        id: number;
        name: string;
        description: string;
        createdAt: Date;
    }>;
    deleteAvatar(id: number): Promise<{
        id: number;
        name: string;
        description: string;
        createdAt: Date;
    }>;
}
declare const _default: AdminAvatarService;
export default _default;
//# sourceMappingURL=admin.avatar.service.d.ts.map