import { Routes, Route } from "react-router";
import { RecipesPage } from "./pages/RecipesPage";
import { RecipeDetailPage } from "./pages/RecipeDetailPage";
import { EditRecipePage } from "./pages/EditRecipePage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<RecipesPage />} />
      <Route path="/recipes/:id" element={<RecipeDetailPage />} />
      <Route path="/recipes/:id/edit" element={<EditRecipePage />} />
    </Routes>
  );
}

export default App;
