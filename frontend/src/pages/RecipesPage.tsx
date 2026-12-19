import { Link } from "react-router";
import { useRecipes } from "../hooks/useRecipes";
import { useDeleteRecipe } from "../hooks/useDeleteRecipe";
import { TomatoIllustration } from "../components/TomatoIllustration";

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
    <main className="page-container">
      <section className="recipes-hero">
        <div className="recipes-hero-content">
          <span className="hero-eyebrow">YOUR PERSONAL COOKBOOK</span>

          <h1>
            What's cooking
            <span> today?</span>
          </h1>

          <p>Your favorite recipes, all in one delicious place.</p>

          <Link to="/recipes/new" className="button button-primary">
            + New recipe
          </Link>
        </div>

        <div className="recipes-hero-art" aria-hidden="true">
          <TomatoIllustration />
        </div>
      </section>

      <h2>Recipes</h2>

      {recipes.length === 0 ? (
        <p>You don't have any recipes yet.</p>
      ) : (
        <div className="recipes-list">
          {recipes.map((recipe) => (
            <article className="recipe-card" key={recipe.id}>
              <div className="recipe-card-content">
                <h2>
                  <Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link>
                </h2>

                <p>{recipe.servings} servings</p>

                {recipe.prep_time_minutes !== null && (
                  <p>{recipe.prep_time_minutes} min</p>
                )}
              </div>

              <button
                type="button"
                className="button-delete"
                disabled={isDeleting}
                onClick={() => {
                  if (window.confirm(`Delete "${recipe.title}"?`)) {
                    deleteRecipe(recipe.id);
                  }
                }}
              >
                Delete
              </button>
            </article>
          ))}
        </div>
      )}

      {deleteError && <p>Failed to delete recipe: {deleteError.message}</p>}
    </main>
  );
}
