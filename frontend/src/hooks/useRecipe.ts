import { useQuery } from "@tanstack/react-query";
import { getRecipe } from "../services/recipesApi";

export function useRecipe(id: number) {
  return useQuery({
    queryKey: ["recipes", id],
    queryFn: () => getRecipe(id),
    enabled: Number.isInteger(id) && id > 0,
  });
}
