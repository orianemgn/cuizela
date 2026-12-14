import type { Recipe, CreateRecipeInput } from "../types/recipe";

export async function getRecipes(): Promise<Recipe[]> {
  const response = await fetch("/api/v1/recipes");

  if (!response.ok) {
    throw new Error("Failed to fetch recipes");
  }

  const body: { data: Recipe[] } = await response.json();

  return body.data;
}

export async function createRecipe(input: CreateRecipeInput): Promise<Recipe> {
  const response = await fetch("/api/v1/recipes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ recipe: input }),
  });

  if (!response.ok) {
    throw new Error("Failed to create recipes");
  }

  const body: { data: Recipe } = await response.json();

  return body.data;
}

export async function getRecipe(id: number): Promise<Recipe> {
  const response = await fetch(`/api/v1/recipes/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch recipe");
  }

  const body: { data: Recipe } = await response.json();

  return body.data;
}
