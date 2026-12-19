import { Link } from "react-router";
import { RecipeForm } from "../components/RecipeForm";

export function NewRecipePage() {
  return (
    <main className="page-container">
      <Link to="/recipes">← Back to recipes</Link>

      <h1>New recipe</h1>
      <p>Let's make something delicious.</p>

      <RecipeForm />
    </main>
  );
}
