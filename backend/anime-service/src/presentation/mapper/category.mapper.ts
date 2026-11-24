import { Category } from '@domain/entities/category/category.entity';
import { CategoryResponseDto } from '@presentation/dto/responses/categoryResponse.dto';

export const categoryMapper = (category: Category): CategoryResponseDto => {
  return {
    id: category.getId().toString(),
    title: category.getTitle(),
    description: category.getDescription()?.getValue() ?? null,
  };
};
