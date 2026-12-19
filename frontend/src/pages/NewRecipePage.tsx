import { Link } from "react-router";
import { RecipeForm } from "../components/RecipeForm";

export function NewRecipePage() {
  return (
    <main className="page-container">
      <Link to="/recipes" className="back-link">
        <span aria-hidden="true">←</span>
        Back to recipes
      </Link>

      <div className="edit-page-header">
        <h1>New recipe</h1>
        <p>Let's make something delicious.</p>
      </div>

      <RecipeForm />
    </main>
  );
}
