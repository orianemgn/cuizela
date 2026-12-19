import { Link, useParams } from "react-router";
import { useRecipe } from "../hooks/useRecipe";

export function RecipeDetailPage() {
  const { id } = useParams();
  const recipeId = Number(id);

  const { data: recipe, isPending, isError } = useRecipe(recipeId);

  if (!id || !Number.isInteger(recipeId) || recipeId <= 0) {
    return (
      <main className="page-container">
        <p role="alert">Invalid recipe ID.</p>
      </main>
    );
  }

  if (isPending) {
    return (
      <main className="page-container">
        <p>Loading recipe...</p>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="page-container">
        <p role="alert">Could not load recipe.</p>
      </main>
    );
  }

  if (!recipe) {
    return (
      <main className="page-container">
        <p>Recipe not found.</p>
      </main>
    );
  }

  return (
    <main className="page-container recipe-detail-page">
      <Link to="/recipes" className="back-link">
        <span aria-hidden="true">←</span>
        Back to recipes
      </Link>

      <header className="recipe-detail-header">
        <span className="recipe-detail-eyebrow">FROM YOUR COOKBOOK</span>

        <h1>{recipe.title}</h1>

        {recipe.description && (
          <p className="recipe-detail-description">{recipe.description}</p>
        )}

        <div className="recipe-detail-toolbar">
          <div className="recipe-detail-meta">
            <span>{recipe.servings} servings</span>

            {recipe.prep_time_minutes !== null && (
              <span>{recipe.prep_time_minutes} min</span>
            )}
          </div>

          <Link
            to={`/recipes/${recipe.id}/edit`}
            className="button button-primary recipe-edit-button"
          >
            Edit recipe
          </Link>
        </div>
      </header>

      <section className="recipe-detail-preparation">
        <h2>Preparation</h2>

        {recipe.recipe_steps.length === 0 ? (
          <p className="recipe-detail-empty">No preparation steps yet.</p>
        ) : (
          <ol className="recipe-detail-steps">
            {recipe.recipe_steps.map((step, index) => (
              <li key={step.id} className="recipe-detail-step">
                <span className="recipe-detail-step-number" aria-hidden="true">
                  {index + 1}
                </span>

                <p>{step.instruction}</p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
