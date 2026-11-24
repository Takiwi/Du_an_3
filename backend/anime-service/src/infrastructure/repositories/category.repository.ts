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

  async findManyById(categories: CategoryId[]): Promise<Category[]> {
    const results = await this.client.category.findMany({
      where: {
        id: { in: categories.map((cate) => cate.toString()) },
      },
    });

    return results
      ? results.map((result) => Category.reconstitute(result.id, result.title))
      : [];
  }

  async getAll(): Promise<Category[]> {
    const results = await this.client.category.findMany({
      orderBy: {
        title: 'asc',
      },
    });

    return results.map((result) =>
      Category.reconstitute(result.id, result.title),
    );
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prisma);
  }
}
