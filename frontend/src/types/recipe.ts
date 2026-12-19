export interface RecipeStep {
  id: number;
  position: number;
  instruction: string;
}

export interface CreateRecipeStepInput {
  position: number;
  instruction: string;
}

export interface Recipe {
  id: number;
  title: string;
  description: string | null;
  servings: number;
  prep_time_minutes: number | null;
  recipe_steps: RecipeStep[];
}

export interface CreateRecipeInput {
  title: string;
  description?: string;
  servings: number;
  prep_time_minutes?: number;
  recipe_steps_attributes?: CreateRecipeStepInput[];
}

export interface UpdateRecipeStepInput {
  id?: number;
  position?: number;
  instruction?: string;
  _destroy?: boolean;
}

export interface UpdateRecipeInput {
  title?: string;
  description?: string;
  servings?: number;
  prep_time_minutes?: number | null;
  recipe_steps_attributes?: UpdateRecipeStepInput[];
}
