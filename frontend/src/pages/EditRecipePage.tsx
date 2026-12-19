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

  // Watch changes to steps, including deletion flags
  const watchedSteps = useWatch({
    control,
    name: "recipe_steps_attributes",
  });

  // Populate the form without overwriting unsaved changes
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

  // Add a new step after the highest existing position
  const addStep = () => {
    const steps = getValues("recipe_steps_attributes") ?? [];

    const nextPosition =
      Math.max(0, ...steps.map((step) => step.position ?? 0)) + 1;

    append({
      position: nextPosition,
      instruction: "",
    });
  };

  // Mark saved steps for deletion.
  // Remove unsaved steps directly from the form.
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

  // Send updated values to Rails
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

  // Handle loading and error states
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

  // Count only visible steps for the empty state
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

      <form className="recipe-form" onSubmit={handleSubmit(onSubmit)}>
        {/* Recipe title */}
        <div className="form-field">
          <label htmlFor="title">Recipe title *</label>

          <input
            id="title"
            type="text"
            {...register("title", {
              required: "Title is required",
              validate: (value) => !!value?.trim() || "Title cannot be blank",
            })}
          />

          {errors.title && (
            <p className="field-error">{errors.title.message}</p>
          )}
        </div>

        {/* Description */}
        <div className="form-field">
          <label htmlFor="description">Description</label>

          <textarea
            id="description"
            rows={3}
            placeholder="Describe your recipe..."
            {...register("description")}
          />
        </div>

        {/* Servings and preparation time */}
        <div className="form-row">
          <div className="form-field">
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

            {errors.servings && (
              <p className="field-error">{errors.servings.message}</p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="prep_time_minutes">Preparation time (min)</label>

            <input
              id="prep_time_minutes"
              type="number"
              min="0"
              step="1"
              placeholder="e.g. 20"
              {...register("prep_time_minutes", {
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
              <p className="field-error">{errors.prep_time_minutes.message}</p>
            )}
          </div>
        </div>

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
              // Keep deleted steps in form state but hide them
              if (watchedSteps?.[index]?._destroy) {
                return null;
              }

              // Visual numbering does not change database positions
              const visibleNumber = fields
                .slice(0, index + 1)
                .filter((_, i) => !watchedSteps?.[i]?._destroy).length;

              return (
                <div className="recipe-step" key={field.id}>
                  <label htmlFor={`step-${index}`}>
                    Instruction {visibleNumber}
                  </label>

                  <input
                    id={`step-${index}`}
                    type="text"
                    placeholder="e.g. Cook the pasta for 10 minutes"
                    {...register(
                      `recipe_steps_attributes.${index}.instruction`,
                      {
                        required: "Instruction is required",
                        validate: (value) =>
                          (value?.trim().length ?? 0) > 0 ||
                          "Instruction cannot be blank",
                      },
                    )}
                  />

                  {errors.recipe_steps_attributes?.[index]?.instruction && (
                    <p className="field-error">
                      {
                        errors.recipe_steps_attributes[index].instruction
                          ?.message
                      }
                    </p>
                  )}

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
          <p className="field-error">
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
            <p className="field-error">
              Some recipe data could not be saved. Please check the preparation
              steps.
            </p>
          )}

        {/* Submit button */}
        <div className="form-actions">
          <Link to={`/recipes/${recipe.id}`} className="button button-outline">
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
    </main>
  );
}
