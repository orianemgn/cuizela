import { Link } from "react-router";
import { useFieldArray, useForm } from "react-hook-form";
import { useCreateRecipe } from "../hooks/useCreateRecipe";
import { ApiValidationError } from "../services/ApiValidationError";
import type { CreateRecipeInput } from "../types/recipe";

export function RecipeForm() {
  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateRecipeInput>({
    defaultValues: {
      title: "",
      description: "",
      servings: 2,
      prep_time_minutes: undefined,
      recipe_steps_attributes: [],
    },
  });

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
    <form className="recipe-form" onSubmit={handleSubmit(onSubmit)}>
      {/* Recipe information */}

      <div className="form-field">
        <label htmlFor="title">Recipe title *</label>

        <input
          id="title"
          type="text"
          placeholder="e.g. Creamy tomato pasta"
          {...register("title", {
            required: "Title is required",
            validate: (value) =>
              value.trim().length > 0 || "Title cannot be blank",
          })}
        />

        {errors.title && (
          <p className="field-error" role="alert">
            {errors.title.message}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="description">Description</label>

        <textarea
          id="description"
          rows={3}
          placeholder="Describe your recipe..."
          {...register("description")}
        />

        {errors.description && (
          <p className="field-error" role="alert">
            {errors.description.message}
          </p>
        )}
      </div>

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
            <p className="field-error" role="alert">
              {errors.servings.message}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="prep_time_minutes">Preparation time (minutes)</label>

          <input
            id="prep_time_minutes"
            type="number"
            min="0"
            step="1"
            placeholder="e.g. 20"
            {...register("prep_time_minutes", {
              setValueAs: (value) => (value === "" ? undefined : Number(value)),
              min: {
                value: 0,
                message: "Preparation time cannot be negative",
              },
              validate: (value) =>
                value === undefined ||
                Number.isInteger(value) ||
                "Preparation time must be a whole number",
            })}
          />

          {errors.prep_time_minutes && (
            <p className="field-error" role="alert">
              {errors.prep_time_minutes.message}
            </p>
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
          {fields.map((field, index) => (
            <div className="recipe-step" key={field.id}>
              <div className="form-field">
                <label htmlFor={`step-${index}`}>Instruction {index + 1}</label>

                <textarea
                  id={`step-${index}`}
                  rows={2}
                  placeholder="e.g. Cook the pasta for 10 minutes"
                  {...register(`recipe_steps_attributes.${index}.instruction`, {
                    required: "Instruction is required",
                    validate: (value) =>
                      (value?.trim().length ?? 0) > 0 ||
                      "Instruction cannot be blank",
                  })}
                />

                {errors.recipe_steps_attributes?.[index]?.instruction && (
                  <p className="field-error" role="alert">
                    {errors.recipe_steps_attributes[index].instruction.message}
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

      {/* General API errors */}

      {error && !(error instanceof ApiValidationError) && (
        <p className="field-error" role="alert">
          Failed to create recipe: {error.message}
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
  );
}
