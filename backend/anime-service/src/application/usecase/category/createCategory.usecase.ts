import { Category } from '@domain/entities/category/category.entity';
import {
  CATEGORY_REPOSITORY_TOKEN,
  type ICategoryRepository,
} from '@domain/repositories/ICategory.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { CreateCategoryInput } from './category.contract';

@Injectable()
export class CreateCategoryUsecase {
  constructor(
    @Inject(CATEGORY_REPOSITORY_TOKEN)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(
    input: CreateCategoryInput,
  ): Promise<Result<Category, AppError>> {
    // 1. check category
    const isExists = await this.categoryRepository.findByTitle(input.title);

    if (isExists) {
      return err(
        new AppError(
          'CATEGORY_ALREADY_EXISTS',
          `Category ${input.title} is already exists`,
        ),
      );
    }

    // 2. check category
    const category = Category.create(input);

    if (category.isErr()) return err(category.error);

    // 3. insert category
    await this.categoryRepository.insertCategory(category.value);

    return ok(category.value);
  }
}
