import { Routes, Route } from "react-router";
import { RecipesPage } from "./pages/RecipesPage";
import { RecipeDetailPage } from "./pages/RecipeDetailPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<RecipesPage />} />
      <Route path="/recipes/:id" element={<RecipeDetailPage />} />
    </Routes>
  );
}

export default App;
