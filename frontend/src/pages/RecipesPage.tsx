import { Link } from "react-router";
import { useRecipes } from "../hooks/useRecipes";
import { useDeleteRecipe } from "../hooks/useDeleteRecipe";
import { RecipeForm } from "../components/RecipeForm";

export function RecipesPage() {
  const { data: recipes, isPending, isError } = useRecipes();

  const {
    mutate: deleteRecipe,
    isPending: isDeleting,
    error: deleteError,
  } = useDeleteRecipe();

  if (isPending) {
    return <p>Loading recipes...</p>;
  }

  if (isError || !recipes) {
    return <p>Could not load recipes.</p>;
  }

  return (
    <main>
      <h1>My recipes</h1>

      <RecipeForm />

      <h2>Recipes</h2>

      {recipes.length === 0 ? (
        <p>You don't have any recipes yet.</p>
      ) : (
        <div>
          {recipes.map((recipe) => (
            <div key={recipe.id}>
              <Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => {
                  if (window.confirm(`Delete "${recipe.title}"?`)) {
                    deleteRecipe(recipe.id);
                  }
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {deleteError && <p>Failed to delete recipe: {deleteError.message}</p>}
    </main>
  );
}
