import { useEffect } from "react";
import {
  FormProvider,
  useFieldArray,
  useForm,
  useWatch,
} from "react-hook-form";
import { Link, useParams } from "react-router";

import { RecipeFields } from "../components/recipes/RecipeFields";
import { useRecipe } from "../hooks/useRecipe";
import { useUpdateRecipe } from "../hooks/useUpdateRecipe";
import { ApiValidationError } from "../services/ApiValidationError";
import type { UpdateRecipeInput } from "../types/recipe";

export function EditRecipePage() {
  const { id } = useParams();
  const recipeId = Number(id);

  const {
    data: recipe,
    isPending: isLoading,
    isError: isLoadingError,
  } = useRecipe(recipeId);

  const methods = useForm<UpdateRecipeInput>({
    defaultValues: {
      title: "",
      description: "",
      servings: 2,
      prep_time_minutes: null,
      recipe_steps_attributes: [],
    },
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    setError,
    formState: { errors, isDirty },
  } = methods;

  const {
    mutate,
    isPending: isUpdating,
    error: updateError,
  } = useUpdateRecipe();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "recipe_steps_attributes",
  });

  const watchedSteps = useWatch({
    control,
    name: "recipe_steps_attributes",
  });

  // Populate the form without overwriting user edits.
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

  // New steps are added after the highest position.
  const addStep = () => {
    const steps = getValues("recipe_steps_attributes") ?? [];

    const nextPosition =
      Math.max(0, ...steps.map((step) => step.position ?? 0)) + 1;

    append({
      position: nextPosition,
      instruction: "",
    });
  };

  // Existing steps must be marked for deletion.
  // Unsaved steps can simply be removed.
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

  const onSubmit = (data: UpdateRecipeInput) => {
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

  if (!id || !Number.isInteger(recipeId) || recipeId <= 0) {
    return (
      <main className="page-container">
        <p role="alert">Invalid recipe ID.</p>
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="page-container">
        <p>Loading recipe...</p>
      </main>
    );
  }

  if (isLoadingError) {
    return (
      <main className="page-container">
        <p role="alert">Could not load recipe.</p>
      </main>
    );
  }

  if (!recipe) {
    return (
      <main className="page-container">
        <p>Recipe not found.</p>
      </main>
    );
  }

  const visibleStepsCount = fields.filter(
    (_, index) => !watchedSteps?.[index]?._destroy,
  ).length;

  return (
    <main className="page-container">
      <Link to={`/recipes/${recipe.id}`} className="back-link">
        ← Back to recipe
      </Link>

      <div className="edit-page-header">
        <h1>Edit recipe</h1>
        <p>Make your recipe even more delicious.</p>
      </div>

      <FormProvider {...methods}>
        <form className="recipe-form" onSubmit={handleSubmit(onSubmit)}>
          {/* Shared fields */}
          <RecipeFields emptyPrepTimeValue={null} />

          {/* Preparation steps */}
          <section className="recipe-steps-section">
            <div className="section-heading">
              <h2>Preparation steps</h2>
              <p>Write each instruction in the order it should happen.</p>
            </div>

            <div className="recipe-steps-list">
              {visibleStepsCount === 0 && (
                <p className="empty-steps">
                  No preparation steps yet. Add your first one!
                </p>
              )}

              {fields.map((field, index) => {
                // Preserve deleted fields in form state.
                if (watchedSteps?.[index]?._destroy) {
                  return null;
                }

                // Visual numbering only.
                const visibleNumber = fields
                  .slice(0, index + 1)
                  .filter((_, i) => !watchedSteps?.[i]?._destroy).length;

                return (
                  <div className="recipe-step" key={field.id}>
                    <div className="form-field">
                      <label htmlFor={`step-${index}`}>
                        Instruction {visibleNumber}
                      </label>

                      <textarea
                        id={`step-${index}`}
                        rows={2}
                        placeholder="e.g. Cook the pasta for 10 minutes"
                        aria-invalid={Boolean(
                          errors.recipe_steps_attributes?.[index]?.instruction,
                        )}
                        {...register(
                          `recipe_steps_attributes.${index}.instruction`,
                          {
                            required: "Instruction is required",
                            validate: (value) =>
                              Boolean(value?.trim()) ||
                              "Instruction cannot be blank",
                          },
                        )}
                      />

                      {errors.recipe_steps_attributes?.[index]?.instruction && (
                        <p className="field-error" role="alert">
                          {
                            errors.recipe_steps_attributes[index].instruction
                              ?.message
                          }
                        </p>
                      )}
                    </div>

                    <div className="recipe-step-actions">
                      <button
                        type="button"
                        className="button-danger"
                        onClick={() => removeStep(index)}
                      >
                        Remove step
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              className="button-secondary add-step-button"
              onClick={addStep}
            >
              + Add step
            </button>
          </section>

          {/* API errors */}
          {updateError && !(updateError instanceof ApiValidationError) && (
            <p className="field-error" role="alert">
              Failed to update recipe. Please try again.
            </p>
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
              <p className="field-error" role="alert">
                Some recipe data could not be saved. Please check the
                preparation steps.
              </p>
            )}

          {/* Form actions */}
          <div className="form-actions">
            <Link
              to={`/recipes/${recipe.id}`}
              className="button button-outline"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="button-primary"
              disabled={isUpdating}
            >
              {isUpdating ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </FormProvider>
    </main>
  );
}
