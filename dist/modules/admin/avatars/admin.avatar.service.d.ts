declare class AdminAvatarService {
    listAvatars(): Promise<({
        id: number;
        name: string;
        description: string;
        voiceId: string | null;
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
        voiceId: string | null;
        createdAt: Date;
    }>;
    createAvatar(data: {
        name: string;
        description?: string;
        voiceId?: string | null;
    }): Promise<{
        id: number;
        name: string;
        description: string;
        voiceId: string | null;
        createdAt: Date;
    }>;
    updateAvatar(id: number, data: {
        name?: string;
        description?: string;
        voiceId?: string | null;
    }): Promise<{
        id: number;
        name: string;
        description: string;
        voiceId: string | null;
        createdAt: Date;
    }>;
    deleteAvatar(id: number): Promise<{
        id: number;
        name: string;
        description: string;
        voiceId: string | null;
        createdAt: Date;
    }>;
}
declare const _default: AdminAvatarService;
export default _default;
//# sourceMappingURL=admin.avatar.service.d.ts.map