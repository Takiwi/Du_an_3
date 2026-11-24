import {
  CATEGORY_REPOSITORY_TOKEN,
  type ICategoryRepository,
} from '@domain/repositories/ICategory.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { UpdateCategoryInput } from './category.contract';
import { CategoryId } from '@domain/value-objects/categoryId.vo';

@Injectable()
export class UpdateCategoryUsecase {
  constructor(
    @Inject(CATEGORY_REPOSITORY_TOKEN)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(
    id: string,
    input: UpdateCategoryInput,
  ): Promise<Result<void, AppError>> {
    // 1. check category
    const categoryId = CategoryId.create(id);
    if (categoryId.isErr()) return err(categoryId.error);

    const isExists = await this.categoryRepository.findById(categoryId.value);

    if (!isExists) {
      return err(
        new AppError(
          'CATEGORY_NOT_FOUND',
          `Category ${input.title} is not found`,
        ),
      );
    }

    // 2. update category
    const category = isExists.update(input);

    if (category.isErr()) return err(category.error);

    // 3. update category
    await this.categoryRepository.updateCategory(category.value);

    return ok();
  }
}
