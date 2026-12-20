import { useFormContext } from "react-hook-form";

type SharedRecipeFields = {
  title?: string;
  description?: string;
  servings?: number;
  prep_time_minutes?: number | null;
};

type RecipeFieldsProps = {
  emptyPrepTimeValue: null | undefined;
};

export function RecipeFields({ emptyPrepTimeValue }: RecipeFieldsProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext<SharedRecipeFields>();

  return (
    <>
      <div className="form-field">
        <label htmlFor="title">Recipe title *</label>

        <input
          id="title"
          type="text"
          placeholder="e.g. Creamy tomato pasta"
          aria-invalid={Boolean(errors.title)}
          {...register("title", {
            required: "Title is required",
            validate: (value) =>
              Boolean(value?.trim()) || "Title cannot be blank",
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
          aria-invalid={Boolean(errors.description)}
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
            aria-invalid={Boolean(errors.servings)}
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
            aria-invalid={Boolean(errors.prep_time_minutes)}
            {...register("prep_time_minutes", {
              setValueAs: (value) =>
                value === "" ? emptyPrepTimeValue : Number(value),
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
            <p className="field-error" role="alert">
              {errors.prep_time_minutes.message}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
