import { Link, useParams } from "react-router";
import { useRecipe } from "../hooks/useRecipe";

export function RecipeDetailPage() {
  const { id } = useParams();
  const recipeId = Number(id);

  const { data: recipe, isPending, isError } = useRecipe(recipeId);

  if (!id || !Number.isInteger(recipeId) || recipeId <= 0) {
    return <p>Invalid recipe ID.</p>;
  }

  if (isPending) {
    return <p>Loading recipe...</p>;
  }

  if (isError) {
    return <p>Could not load recipe.</p>;
  }

  if (!recipe) {
    return <p>Recipe not found.</p>;
  }

  return (
    <main>
      <Link to="/">Back to recipes</Link>

      <h1>{recipe.title}</h1>

      {recipe.description && <p>{recipe.description}</p>}

      <p>Servings: {recipe.servings}</p>

      {recipe.prep_time_minutes !== null && (
        <p>Preparation time: {recipe.prep_time_minutes} min</p>
      )}

      <h2> Preparation:</h2>
      {recipe.recipe_steps.length === 0 ? (
        <p>No preparation steps yet.</p>
      ) : (
        <div>
          {recipe.recipe_steps.map((step, index) => (
            <p key={step.id}>
              {index + 1}. {step.instruction}
            </p>
          ))}
        </div>
      )}

      <Link to={`/recipes/${recipe.id}/edit`}>Edit recipe</Link>
    </main>
  );
}
