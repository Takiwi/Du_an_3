import { Category } from '@domain/entities/category/category.entity';
import {
  CATEGORY_REPOSITORY_TOKEN,
  type ICategoryRepository,
} from '@domain/repositories/ICategory.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { ok, Result } from 'neverthrow';

@Injectable()
export class GetCategoriesUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY_TOKEN)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(): Promise<Result<Category[], AppError>> {
    const categories = await this.categoryRepository.getAll();
    return ok(categories);
  }
}
