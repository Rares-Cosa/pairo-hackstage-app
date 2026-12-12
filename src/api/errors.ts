import { ZodError } from "zod";
import type { ApiError } from "@contract/api";

/** An error the user sees: HTTP status + stable code + Romanian message. */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export const notFound = (what: string) => new AppError(404, "not_found", `Nu am găsit ${what}.`);
export const forbidden = () => new AppError(403, "forbidden", "Nu aveți acces la această acțiune.");
export const unauthorized = () => new AppError(401, "unauthorized", "Autentificați-vă mai întâi.");

/** Turns any thrown value into an `ApiError` response; unexpected errors are logged with their detail. */
export function errorResponse(error: unknown): Response {
  if (error instanceof AppError) return body(error.status, error.code, error.message);
  if (error instanceof ZodError) {
    return body(400, "invalid_input", `Date invalide: ${error.issues.map((i) => i.path.join(".") || i.message).join(", ")}.`);
  }
  console.error("[api] unexpected error", error);
  return body(500, "internal", "A apărut o eroare. Încercați din nou.");
}

function body(status: number, code: string, message: string): Response {
  return Response.json({ error: { code, message } } satisfies ApiError, { status });
}
