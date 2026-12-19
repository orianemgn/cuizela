import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateRecipe } from "../services/recipesApi";
import type { UpdateRecipeInput } from "../types/recipe";

type UpdateRecipeVariables = {
  id: number;
  input: UpdateRecipeInput;
};

export function useUpdateRecipe() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: UpdateRecipeVariables) =>
      updateRecipe(id, input),

    onSuccess: async (_recipe, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["recipes", variables.id],
        }),
        queryClient.invalidateQueries({
          queryKey: ["recipes"],
          exact: true,
        }),
      ]);
    },
  });
}
