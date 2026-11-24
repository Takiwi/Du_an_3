export interface CreateCategoryInput {
  title: string;
  description: string | null;
}

export type UpdateCategoryInput = Partial<CreateCategoryInput>;
