import { User, Prisma } from '@prisma/client';
declare class AdminUserRepository {
    findAll(filters: {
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
                    price: Prisma.Decimal;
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
    findById(id: number): Promise<{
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
                price: Prisma.Decimal;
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
    } | null>;
    findByEmail(email: string): Promise<User | null>;
    findByUsername(username: string): Promise<User | null>;
    create(data: Prisma.UserCreateInput): Promise<User>;
    update(id: number, data: Prisma.UserUpdateInput): Promise<User>;
    delete(id: number): Promise<User>;
}
declare const _default: AdminUserRepository;
export default _default;
//# sourceMappingURL=admin.user.repository.d.ts.map