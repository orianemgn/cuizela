import { Link } from "react-router";
import { FormProvider, useFieldArray, useForm } from "react-hook-form";

import { RecipeFields } from "./recipes/RecipeFields";
import { useCreateRecipe } from "../hooks/useCreateRecipe";
import { ApiValidationError } from "../services/ApiValidationError";
import type { CreateRecipeInput } from "../types/recipe";

export function RecipeForm() {
  const methods = useForm<CreateRecipeInput>({
    defaultValues: {
      title: "",
      description: "",
      servings: 2,
      prep_time_minutes: undefined,
      recipe_steps_attributes: [],
    },
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = methods;

  const { mutate, isPending, error } = useCreateRecipe();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "recipe_steps_attributes",
  });

  const onSubmit = (data: CreateRecipeInput) => {
    const payload: CreateRecipeInput = {
      ...data,
      recipe_steps_attributes: data.recipe_steps_attributes?.map(
        (step, index) => ({
          ...step,
          position: index + 1,
        }),
      ),
    };

    mutate(payload, {
      onSuccess: () => {
        reset();
      },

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
    });
  };

  return (
    <FormProvider {...methods}>
      <form className="recipe-form" onSubmit={handleSubmit(onSubmit)}>
        {/* Shared recipe fields */}
        <RecipeFields emptyPrepTimeValue={undefined} />

        {/* Preparation steps */}
        <section className="recipe-steps-section">
          <div className="section-heading">
            <h2>Preparation steps</h2>
            <p>Write each instruction in the order it should happen.</p>
          </div>

          <div className="recipe-steps-list">
            {fields.map((field, index) => (
              <div className="recipe-step" key={field.id}>
                <div className="form-field">
                  <label htmlFor={`step-${index}`}>
                    Instruction {index + 1}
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
                    onClick={() => remove(index)}
                  >
                    Remove step
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="button-secondary add-step-button"
            onClick={() =>
              append({
                position: fields.length + 1,
                instruction: "",
              })
            }
          >
            + Add step
          </button>
        </section>

        {/* API errors */}
        {error && !(error instanceof ApiValidationError) && (
          <p className="field-error" role="alert">
            Failed to create recipe: {error.message}
          </p>
        )}

        {error instanceof ApiValidationError &&
          Object.keys(error.errors).some(
            (field) =>
              ![
                "title",
                "description",
                "servings",
                "prep_time_minutes",
              ].includes(field),
          ) && (
            <p className="field-error" role="alert">
              Some recipe data could not be saved. Please check the preparation
              steps.
            </p>
          )}

        {/* Form actions */}
        <div className="form-actions">
          <Link to="/recipes" className="button button-outline">
            Cancel
          </Link>

          <button type="submit" className="button-primary" disabled={isPending}>
            {isPending ? "Creating..." : "Create recipe"}
          </button>
        </div>
      </form>
    </FormProvider>
  );
}
