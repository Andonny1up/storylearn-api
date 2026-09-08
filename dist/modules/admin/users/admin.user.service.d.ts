declare class AdminUserService {
    listUsers(filters: {
        search?: string;
        isActive?: boolean;
        isStaff?: boolean;
        isSuperuser?: boolean;
        limit?: number;
        offset?: number;
    }): Promise<{
        total: number;
        users: {
            _count: {
                progress: number;
            };
            createdAt: Date;
            email: string;
            firstName: string | null;
            id: number;
            isActive: boolean;
            isStaff: boolean;
            isSuperuser: boolean;
            lastName: string | null;
            subscription: ({
                plan: {
                    id: number;
                    name: string;
                    price: import("@prisma/client-runtime-utils").Decimal;
                    durationDays: number;
                    hasUnlimitedStories: boolean;
                    hasAiConversation: boolean;
                    maxStoriesPerMonth: number | null;
                    description: string | null;
                    createdAt: Date;
                } | null;
            } & {
                id: number;
                userId: number;
                planId: number | null;
                startDate: Date;
                endDate: Date | null;
                renewedAt: Date | null;
                isActive: boolean;
                autoRenew: boolean;
                paymentId: string | null;
                createdAt: Date;
                updatedAt: Date;
            }) | null;
            updatedAt: Date;
            username: string;
        }[];
    }>;
    getUserById(id: number): Promise<{
        createdAt: Date;
        email: string;
        firstName: string | null;
        id: number;
        isActive: boolean;
        isStaff: boolean;
        isSuperuser: boolean;
        lastName: string | null;
        progress: ({
            story: {
                id: number;
                level: string;
                title: string;
            };
        } & {
            id: number;
            userId: number;
            storyId: number;
            currentSegment: number;
            completed: boolean;
            timesPlayed: number;
            startedAt: Date;
            completedAt: Date | null;
            lastAccessed: Date;
        })[];
        subscription: ({
            plan: {
                id: number;
                name: string;
                price: import("@prisma/client-runtime-utils").Decimal;
                durationDays: number;
                hasUnlimitedStories: boolean;
                hasAiConversation: boolean;
                maxStoriesPerMonth: number | null;
                description: string | null;
                createdAt: Date;
            } | null;
        } & {
            id: number;
            userId: number;
            planId: number | null;
            startDate: Date;
            endDate: Date | null;
            renewedAt: Date | null;
            isActive: boolean;
            autoRenew: boolean;
            paymentId: string | null;
            createdAt: Date;
            updatedAt: Date;
        }) | null;
        updatedAt: Date;
        username: string;
    }>;
    createUser(data: {
        email: string;
        username: string;
        password: string;
        firstName?: string;
        lastName?: string;
        isActive?: boolean;
        isStaff?: boolean;
        isSuperuser?: boolean;
    }): Promise<{
        id: number;
        email: string;
        username: string;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
        isStaff: boolean;
        isSuperuser: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updateUser(id: number, data: {
        email?: string;
        username?: string;
        firstName?: string;
        lastName?: string;
        isActive?: boolean;
        isStaff?: boolean;
        isSuperuser?: boolean;
    }): Promise<{
        id: number;
        email: string;
        username: string;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
        isStaff: boolean;
        isSuperuser: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    resetPassword(id: number, newPassword: string): Promise<{
        success: boolean;
        message: string;
    }>;
    deleteUser(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
}
declare const _default: AdminUserService;
export default _default;
//# sourceMappingURL=admin.user.service.d.ts.map