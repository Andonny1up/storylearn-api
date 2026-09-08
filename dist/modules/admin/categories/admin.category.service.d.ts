declare class AdminCategoryService {
    listCategories(): Promise<({
        id: number;
        name: string;
        slug: string;
        description: string | null;
        icon: string | null;
        createdAt: Date;
    } & {
        _count: {
            stories: number;
        };
    })[]>;
    getCategoryById(id: number): Promise<{
        id: number;
        name: string;
        slug: string;
        description: string | null;
        icon: string | null;
        createdAt: Date;
    }>;
    createCategory(data: {
        name: string;
        slug?: string;
        description?: string;
        icon?: string;
    }): Promise<{
        id: number;
        name: string;
        slug: string;
        description: string | null;
        icon: string | null;
        createdAt: Date;
    }>;
    updateCategory(id: number, data: {
        name?: string;
        slug?: string;
        description?: string;
        icon?: string;
    }): Promise<{
        id: number;
        name: string;
        slug: string;
        description: string | null;
        icon: string | null;
        createdAt: Date;
    }>;
    deleteCategory(id: number): Promise<{
        id: number;
        name: string;
        slug: string;
        description: string | null;
        icon: string | null;
        createdAt: Date;
    }>;
}
declare const _default: AdminCategoryService;
export default _default;
//# sourceMappingURL=admin.category.service.d.ts.map