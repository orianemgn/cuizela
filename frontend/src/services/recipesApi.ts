import type {
  Recipe,
  CreateRecipeInput,
  UpdateRecipeInput,
} from "../types/recipe";
import { ApiValidationError } from "./ApiValidationError";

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

  if (response.status === 422) {
    const body: { errors: Record<string, string[]> } = await response.json();
    throw new ApiValidationError(body.errors);
  }

  if (!response.ok) {
    throw new Error("Failed to create recipe");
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

export async function updateRecipe(
  id: number,
  input: UpdateRecipeInput,
): Promise<Recipe> {
  const response = await fetch(`/api/v1/recipes/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ recipe: input }),
  });

  if (response.status === 422) {
    const body: { errors: Record<string, string[]> } = await response.json();
    throw new ApiValidationError(body.errors);
  }

  if (!response.ok) {
    throw new Error("Failed to update recipe");
  }

  const body: { data: Recipe } = await response.json();

  return body.data;
}

export async function deleteRecipe(id: number): Promise<void> {
  console.log("Deleting recipe:", id);

  const response = await fetch(`/api/v1/recipes/${id}`, {
    method: "DELETE",
  });

  console.log("DELETE response:", response.status);

  if (!response.ok) {
    throw new Error(`Failed to delete recipe (${response.status})`);
  }
}
