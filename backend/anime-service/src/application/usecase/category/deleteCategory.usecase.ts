import {
  CATEGORY_REPOSITORY_TOKEN,
  type ICategoryRepository,
} from '@domain/repositories/ICategory.repository';
import { CategoryId } from '@domain/value-objects/categoryId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class DeleteCategoryUsecase {
  constructor(
    @Inject(CATEGORY_REPOSITORY_TOKEN)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(categoryId: string): Promise<Result<void, AppError>> {
    // 1. check category
    const id = CategoryId.create(categoryId);
    if (id.isErr()) return err(id.error);

    const isExists = await this.categoryRepository.findById(id.value);

    if (!isExists) {
      return err(
        new AppError(
          'CATEGORY_NOT_FOUND',
          `Category ${categoryId} is not found`,
        ),
      );
    }

    // 2. delete category
    await this.categoryRepository.deleteCategory(id.value);

    return ok();
  }
}
