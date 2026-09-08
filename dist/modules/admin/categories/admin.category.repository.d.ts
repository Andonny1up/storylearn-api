import { Category, Prisma } from '@prisma/client';
declare class AdminCategoryRepository {
    findAll(): Promise<(Category & {
        _count: {
            stories: number;
        };
    })[]>;
    findById(id: number): Promise<Category | null>;
    findBySlug(slug: string): Promise<Category | null>;
    findByName(name: string): Promise<Category | null>;
    create(data: Prisma.CategoryCreateInput): Promise<Category>;
    update(id: number, data: Prisma.CategoryUpdateInput): Promise<Category>;
    delete(id: number): Promise<Category>;
}
declare const _default: AdminCategoryRepository;
export default _default;
//# sourceMappingURL=admin.category.repository.d.ts.map