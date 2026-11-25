import { CategoryId } from '@domain/value-objects/categoryId.vo';
import { Description } from '@domain/value-objects/description.vo';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { BaseCategory, UpdateCategoryProps } from './category.contract';

export class Category {
  private readonly id: CategoryId;
  private title: string;
  private description: Description | null;

  private constructor(
    id: CategoryId,
    title: string,
    description: Description | null,
  ) {
    this.id = id;
    this.title = title;
    this.description = description;
  }

  static create(props: BaseCategory): Result<Category, AppError> {
    const des = Description.create(props.description);
    if (des.isErr()) return err(des.error);

    const categoryId = props.id
      ? CategoryId.create(props.id)
      : CategoryId.createId();

    if (categoryId instanceof CategoryId) {
      return ok(new Category(categoryId, props.title, des.value));
    }

    if (categoryId.isErr()) return err(categoryId.error);

    return ok(new Category(categoryId.value, props.title, des.value));
  }

  static reconstitute(id: string, title: string, description: string | null) {
    const categoryId = CategoryId.reconstitute(id);
    const des = Description.reconstitute(description);

    return new Category(categoryId, title, des);
  }

  update(props: UpdateCategoryProps): Result<Category, AppError> {
    const rawUpdate = Object.assign(this, props);

    const newCategory = Category.create({
      title: rawUpdate.title,
      description: rawUpdate.description,
      id: this.id.toString(),
    });

    if (newCategory.isErr()) return err(newCategory.error);

    return ok(newCategory.value);
  }

  getId() {
    return this.id;
  }

  getTitle() {
    return this.title;
  }

  getDescription() {
    return this.description;
  }
}
