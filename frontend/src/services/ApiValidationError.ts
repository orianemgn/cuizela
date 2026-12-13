export class ApiValidationError extends Error {
  public errors: Record<string, string[]>;

  constructor(errors: Record<string, string[]>) {
    super("Validation failed");

    this.name = "ApiValidationError";
    this.errors = errors;
  }
}
