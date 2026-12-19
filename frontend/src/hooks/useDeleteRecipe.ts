import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteRecipe } from "../services/recipesApi";

export function useDeleteRecipe() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteRecipe(id),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: ["recipes"],
      });
    },
  });
}
