export interface BaseCategory {
  title: string;
  description: string | null;
  id?: string;
}

export type UpdateCategoryProps = Partial<Omit<BaseCategory, 'id'>>;
