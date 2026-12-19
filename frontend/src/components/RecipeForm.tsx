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
      <h2>Create a recipe</h2>

      <div>
        <label htmlFor="title">Recipe title *</label>

        <input
          id="title"
          type="text"
          {...register("title", {
            required: "Title is required",
            validate: (value) =>
              value.trim().length > 0 || "Title cannot be blank",
          })}
        />

        {errors.title && <p>{errors.title.message}</p>}
      </div>

      <div>
        <label htmlFor="description">Description</label>

        <textarea
          id="description"
          rows={3}
          placeholder="Describe your recipe..."
          {...register("description")}
        />
      </div>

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

      <div>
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

        {errors.prep_time_minutes && <p>{errors.prep_time_minutes.message}</p>}
      </div>

      <div>
        <h3>Preparation steps</h3>

        {fields.map((field, index) => (
          <div key={field.id}>
            <label htmlFor={`step-${index}`}>Step {index + 1}</label>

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
              <p>{errors.recipe_steps_attributes[index].instruction.message}</p>
            )}

            <button
              type="button"
              className="button-danger"
              onClick={() => remove(index)}
            >
              Remove
            </button>
          </div>
        ))}

        <button
          type="button"
          className="button-secondary"
          onClick={() =>
            append({
              position: fields.length + 1,
              instruction: "",
            })
          }
        >
          + Add step
        </button>
      </div>

      {error && !(error instanceof ApiValidationError) && (
        <p>Failed to create recipe. Please try again.</p>
      )}

      <button type="submit" className="button-primary" disabled={isPending}>
        {isPending ? "Creating..." : "Create recipe"}
      </button>
    </form>
  );
}
