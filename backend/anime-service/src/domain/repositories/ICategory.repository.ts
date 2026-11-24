import { Category } from '@domain/entities/category/category.entity';
import { CategoryId } from '@domain/value-objects/categoryId.vo';

export const CATEGORY_REPOSITORY_TOKEN = 'ICategoryRepository';

export interface ICategoryRepository {
  findManyById(categories: CategoryId[]): Promise<Category[]>;
  findByTitle(title: string): Promise<Category | null>;

  findById(categoryId: CategoryId): Promise<Category | null>;

  getAll(): Promise<Category[]>;

  insertCategory(category: Category): Promise<void>;

  updateCategory(category: Category): Promise<void>;

  deleteCategory(categoryId: CategoryId): Promise<void>;
}
