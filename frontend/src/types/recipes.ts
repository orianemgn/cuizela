export interface Recipe {
  id: number;
  title: string;
  description: string | null;
  servings: number;
  prep_time_minutes: number | null;
}

export interface CreateRecipeInput {
  title: string;
  description?: string;
  servings: number;
  prep_time_minutes?: number;
}
