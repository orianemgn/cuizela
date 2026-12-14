import { Link } from "react-router";
import { useRecipes } from "../hooks/useRecipes";
import { RecipeForm } from "../components/RecipeForm";

export function RecipesPage() {
  const { data: recipes, isPending, isError } = useRecipes();

  if (isPending) {
    return <p>Loading recipes...</p>;
  }

  if (isError) {
    return <p>Could not load recipes.</p>;
  }

  return (
    <main>
      <h1>My recipes</h1>
      <RecipeForm />

      {recipes.length === 0 ? (
        <p>You don't have any recipes yet.</p>
      ) : (
        <ul>
          {recipes.map((recipe) => (
            <li key={recipe.id}>
              <Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
