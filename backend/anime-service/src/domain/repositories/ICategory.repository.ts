import { Category } from '@domain/entities/category/category.entity';
import { CategoryId } from '@domain/value-objects/categoryId.vo';

export const CATEGORY_REPOSITORY_TOKEN = 'ICategoryRepository';

export interface ICategoryRepository {
  findManyById(categories: CategoryId[]): Promise<Category[]>;
}
