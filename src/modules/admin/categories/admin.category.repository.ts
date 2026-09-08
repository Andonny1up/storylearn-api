import { prisma } from '../../../config/database';
import { Category, Prisma } from '@prisma/client';

class AdminCategoryRepository {
    async findAll(): Promise<(Category & { _count: { stories: number } })[]> {
        return prisma.category.findMany({
            include: {
                _count: {
                    select: { stories: true },
                },
            },
            orderBy: { name: 'asc' },
        });
    }

    async findById(id: number): Promise<Category | null> {
        return prisma.category.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { stories: true },
                },
            },
        });
    }

    async findBySlug(slug: string): Promise<Category | null> {
        return prisma.category.findUnique({
            where: { slug },
        });
    }

    async findByName(name: string): Promise<Category | null> {
        return prisma.category.findUnique({
            where: { name },
        });
    }

    async create(data: Prisma.CategoryCreateInput): Promise<Category> {
        return prisma.category.create({ data });
    }

    async update(id: number, data: Prisma.CategoryUpdateInput): Promise<Category> {
        return prisma.category.update({
            where: { id },
            data,
        });
    }

    async delete(id: number): Promise<Category> {
        return prisma.category.delete({
            where: { id },
        });
    }
}

export default new AdminCategoryRepository();
