import { Category } from '@domain/entities/category/category.entity';
import { ICategoryRepository } from '@domain/repositories/ICategory.repository';
import { CategoryId } from '@domain/value-objects/categoryId.vo';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class CategoryRepository implements ICategoryRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async findByTitle(title: string): Promise<Category | null> {
    const result = await this.client.category.findUnique({
      where: { title },
    });

    return result
      ? Category.reconstitute(result.id, result.title, result.description)
      : null;
  }

  async findById(categoryId: CategoryId): Promise<Category | null> {
    const result = await this.client.category.findUnique({
      where: { id: categoryId.toString() },
    });

    return result
      ? Category.reconstitute(result.id, result.title, result.description)
      : null;
  }

  async insertCategory(category: Category): Promise<void> {
    await this.client.category.create({
      data: {
        id: category.getId().toString(),
        title: category.getTitle(),
        description: category.getDescription()?.getValue(),
      },
    });
  }

  async updateCategory(category: Category): Promise<void> {
    await this.client.category.update({
      where: { id: category.getId().toString() },
      data: {
        title: category.getTitle(),
        description: category.getDescription()?.getValue(),
      },
    });
  }

  async deleteCategory(categoryId: CategoryId): Promise<void> {
    await this.client.category.delete({ where: { id: categoryId.toString() } });
  }

  async findManyById(categories: CategoryId[]): Promise<Category[]> {
    const results = await this.client.category.findMany({
      where: {
        id: { in: categories.map((cate) => cate.toString()) },
      },
    });

    return results
      ? results.map((result) =>
          Category.reconstitute(result.id, result.title, result.description),
        )
      : [];
  }

  async getAll(): Promise<Category[]> {
    const results = await this.client.category.findMany({
      orderBy: {
        title: 'asc',
      },
    });

    return results.map((result) =>
      Category.reconstitute(result.id, result.title, result.description),
    );
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prisma);
  }
}
