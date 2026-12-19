import { useEffect } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { Link, useParams } from "react-router";

import { useRecipe } from "../hooks/useRecipe";
import { useUpdateRecipe } from "../hooks/useUpdateRecipe";
import { ApiValidationError } from "../services/ApiValidationError";
import type { UpdateRecipeInput } from "../types/recipe";

export function EditRecipePage() {
  // Get the recipe ID from the URL
  const { id } = useParams();
  const recipeId = Number(id);

  // Fetch the existing recipe from Rails
  const {
    data: recipe,
    isPending: isLoading,
    isError: isLoadingError,
  } = useRecipe(recipeId);

  // Initialize the edit form
  const {
    control,
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    setError,
    formState: { errors, isDirty },
  } = useForm<UpdateRecipeInput>({
    defaultValues: {
      title: "",
      description: "",
      servings: 2,
      prep_time_minutes: null,
      recipe_steps_attributes: [],
    },
  });

  // Mutation used to save changes to Rails
  const {
    mutate,
    isPending: isUpdating,
    error: updateError,
  } = useUpdateRecipe();

  // Manage the dynamic array of preparation steps
  const { fields, append, remove } = useFieldArray({
    control,
    name: "recipe_steps_attributes",
  });

  // Watch changes to steps, including _destroy flags
  const watchedSteps = useWatch({
    control,
    name: "recipe_steps_attributes",
  });

  // Populate the form when recipe data arrives.
  // Avoid overwriting changes while the user is editing.
  useEffect(() => {
    if (recipe && !isDirty) {
      reset({
        title: recipe.title,
        description: recipe.description ?? "",
        servings: recipe.servings,
        prep_time_minutes: recipe.prep_time_minutes,
        recipe_steps_attributes: recipe.recipe_steps.map((step) => ({
          id: step.id,
          position: step.position,
          instruction: step.instruction,
        })),
      });
    }
  }, [recipe, reset, isDirty]);

  // Add a new step after the highest existing position.
  // Do not change the positions of existing steps.
  const addStep = () => {
    const steps = getValues("recipe_steps_attributes") ?? [];

    const nextPosition =
      Math.max(0, ...steps.map((step) => step.position ?? 0)) + 1;

    append({
      position: nextPosition,
      instruction: "",
    });
  };

  // Remove a step from the form.
  // Saved steps must be marked for deletion so Rails removes them.
  // Unsaved steps can be removed directly from the form.
  const removeStep = (index: number) => {
    const step = getValues(`recipe_steps_attributes.${index}`);

    if (step?.id != null) {
      setValue(`recipe_steps_attributes.${index}._destroy`, true, {
        shouldDirty: true,
      });
    } else {
      remove(index);
    }
  };

  // Send updated recipe values to Rails
  const onSubmit = (data: UpdateRecipeInput) => {
    // Removed steps can still exist in form state.
    // Send their IDs and _destroy flags to Rails.
    const input: UpdateRecipeInput = {
      ...data,
      recipe_steps_attributes: data.recipe_steps_attributes?.map((step) =>
        step._destroy ? { id: step.id, _destroy: true } : step,
      ),
    };

    mutate(
      {
        id: recipeId,
        input,
      },
      {
        onError: (error) => {
          // Map Rails validation errors to form fields
          if (error instanceof ApiValidationError) {
            Object.entries(error.errors).forEach(([field, messages]) => {
              if (
                field === "title" ||
                field === "description" ||
                field === "servings" ||
                field === "prep_time_minutes"
              ) {
                setError(field, {
                  type: "server",
                  message: messages.join(", "),
                });
              }
            });
          }
        },
      },
    );
  };

  // Handle invalid IDs and loading states
  if (!id || !Number.isInteger(recipeId) || recipeId <= 0) {
    return <p>Invalid recipe ID.</p>;
  }

  if (isLoading) {
    return <p>Loading recipe...</p>;
  }

  if (isLoadingError) {
    return <p>Could not load recipe.</p>;
  }

  if (!recipe) {
    return <p>Recipe not found.</p>;
  }

  return (
    <main>
      <Link to={`/recipes/${recipe.id}`}>Back to recipe</Link>

      <h1>Edit recipe</h1>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Recipe title */}
        <div>
          <label htmlFor="title">Recipe title *</label>

          <input
            id="title"
            type="text"
            {...register("title", {
              required: "Title is required",
              validate: (value) => !!value?.trim() || "Title cannot be blank",
            })}
          />

          {errors.title && <p>{errors.title.message}</p>}
        </div>

        {/* Recipe description */}
        <div>
          <label htmlFor="description">Description</label>

          <textarea
            id="description"
            rows={3}
            placeholder="Describe your recipe..."
            {...register("description")}
          />
        </div>

        {/* Number of servings */}
        <div>
          <label htmlFor="servings">Servings *</label>

          <input
            id="servings"
            type="number"
            min="1"
            step="1"
            {...register("servings", {
              valueAsNumber: true,
              min: {
                value: 1,
                message: "Servings must be at least 1",
              },
              validate: (value) => {
                if (!Number.isFinite(value)) {
                  return "Servings is required";
                }

                if (!Number.isInteger(value)) {
                  return "Servings must be a whole number";
                }

                return true;
              },
            })}
          />

          {errors.servings && <p>{errors.servings.message}</p>}
        </div>

        {/* Preparation time */}
        <div>
          <label htmlFor="prep_time_minutes">Preparation time (minutes)</label>

          <input
            id="prep_time_minutes"
            type="number"
            min="0"
            step="1"
            placeholder="e.g. 20"
            {...register("prep_time_minutes", {
              // Send null to Rails when the field is empty
              setValueAs: (value) => (value === "" ? null : Number(value)),
              min: {
                value: 0,
                message: "Preparation time cannot be negative",
              },
              validate: (value) =>
                value == null ||
                Number.isInteger(value) ||
                "Preparation time must be a whole number",
            })}
          />

          {errors.prep_time_minutes && (
            <p>{errors.prep_time_minutes.message}</p>
          )}
        </div>

        {/* Preparation steps */}
        <div>
          <h3>Preparation steps</h3>

          {fields.map((field, index) => {
            // Keep deleted steps in form state but hide them
            if (watchedSteps?.[index]?._destroy) {
              return null;
            }

            return (
              <div key={field.id}>
                <label htmlFor={`step-${index}`}>Instruction {index + 1}</label>

                <input
                  id={`step-${index}`}
                  type="text"
                  {...register(`recipe_steps_attributes.${index}.instruction`, {
                    required: "Instruction is required",
                    validate: (value) =>
                      (value?.trim().length ?? 0) > 0 ||
                      "Instruction cannot be blank",
                  })}
                />

                {errors.recipe_steps_attributes?.[index]?.instruction && (
                  <p>
                    {errors.recipe_steps_attributes[index].instruction?.message}
                  </p>
                )}

                <button type="button" onClick={() => removeStep(index)}>
                  Remove step
                </button>
              </div>
            );
          })}

          {/* Add a new instruction */}
          <button type="button" onClick={addStep}>
            Add step
          </button>
        </div>

        {/* API errors */}
        {updateError && !(updateError instanceof ApiValidationError) && (
          <p>Failed to update recipe. Please try again.</p>
        )}

        {updateError instanceof ApiValidationError &&
          Object.keys(updateError.errors).some(
            (field) =>
              ![
                "title",
                "description",
                "servings",
                "prep_time_minutes",
              ].includes(field),
          ) && (
            <p>
              Some recipe data could not be saved. Please check the preparation
              steps.
            </p>
          )}

        {/* Submit button */}
        <button type="submit" disabled={isUpdating}>
          {isUpdating ? "Saving..." : "Save changes"}
        </button>
      </form>
    </main>
  );
}
