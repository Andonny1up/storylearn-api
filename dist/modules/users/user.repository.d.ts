import { Prisma } from "@prisma/client";
declare class UserRepository {
    findByEmail(email: string): Promise<({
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
    } & {
        id: number;
        email: string;
        username: string;
        password: string;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
        isStaff: boolean;
        isSuperuser: boolean;
        createdAt: Date;
        updatedAt: Date;
    }) | null>;
    findById(id: number): Promise<({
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
    } & {
        id: number;
        email: string;
        username: string;
        password: string;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
        isStaff: boolean;
        isSuperuser: boolean;
        createdAt: Date;
        updatedAt: Date;
    }) | null>;
    findByEmailOrUsername(identifier: string): Promise<({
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
    } & {
        id: number;
        email: string;
        username: string;
        password: string;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
        isStaff: boolean;
        isSuperuser: boolean;
        createdAt: Date;
        updatedAt: Date;
    }) | null>;
    create(data: Prisma.UserCreateInput): Promise<{
        id: number;
        email: string;
        username: string;
        password: string;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
        isStaff: boolean;
        isSuperuser: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    update(id: number, data: Prisma.UserUpdateInput): Promise<{
        id: number;
        email: string;
        username: string;
        password: string;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
        isStaff: boolean;
        isSuperuser: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
declare const _default: UserRepository;
export default _default;
//# sourceMappingURL=user.repository.d.ts.map