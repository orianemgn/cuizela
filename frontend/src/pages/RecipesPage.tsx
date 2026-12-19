import { Link } from "react-router";
import { useRecipes } from "../hooks/useRecipes";
import { useDeleteRecipe } from "../hooks/useDeleteRecipe";
import { RecipesHero } from "../components/RecipesHero";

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
      <main className="page-container">
        <RecipesHero />

        <section className="recipes-section">
          <h2>My recipes</h2>

          {/* Your existing recipes list */}
        </section>
      </main>

      <section className="recipes-section">
        <div className="recipes-section-header">
          <h2>My recipes</h2>
          <span>{recipes.length} recipes</span>
        </div>

        {recipes.length === 0 ? (
          <p>You don't have any recipes yet.</p>
        ) : (
          <div className="recipes-list">
            {recipes.map((recipe) => (
              <article className="recipe-card" key={recipe.id}>
                <div className="recipe-card-content">
                  <Link
                    to={`/recipes/${recipe.id}`}
                    className="recipe-card-title"
                  >
                    {recipe.title}
                  </Link>

                  <div className="recipe-card-meta">
                    <span>{recipe.servings} servings</span>

                    {recipe.prep_time_minutes !== null && (
                      <span>{recipe.prep_time_minutes} min</span>
                    )}
                  </div>
                </div>

                <div className="recipe-card-actions">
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

                  <Link
                    to={`/recipes/${recipe.id}`}
                    className="recipe-card-arrow"
                    aria-label={`View ${recipe.title}`}
                  >
                    →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Display API errors if deletion fails */}
        {deleteError && (
          <p className="delete-error" role="alert">
            Failed to delete recipe: {deleteError.message}
          </p>
        )}
      </section>
    </main>
  );
}
