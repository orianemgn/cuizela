import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createRecipe } from "../services/recipesApi";

export function useCreateRecipe() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRecipe,
    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: ["recipes"],
      });
    },
  });
}
