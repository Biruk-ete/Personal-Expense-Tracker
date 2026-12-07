export type CategoryType = "income" | "expense";

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  color: string;
  createdAt: string;
}

export interface CreateCategoryInput {
  name: string;
  type: CategoryType;
  color: string;
}
