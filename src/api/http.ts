import type { z } from "zod";
import { AppError, errorResponse } from "./errors";

/** Wraps a route handler: any thrown error becomes an `ApiError` response with a Romanian message. */
export function route<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response> | Response,
): (...args: Args) => Promise<Response> {
  return async (...args) => {
    try {
      return await handler(...args);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

/** Parses the JSON body with a contract schema (throws a 400 on bad JSON or bad shape). */
export async function readJson<S extends z.ZodType>(request: Request, schema: S): Promise<z.infer<S>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new AppError(400, "invalid_json", "Cererea nu are un JSON valid.");
  }
  return schema.parse(body);
}

/** Parses the query string with a contract schema. */
export function readQuery<S extends z.ZodType>(request: Request, schema: S): z.infer<S> {
  return schema.parse(Object.fromEntries(new URL(request.url).searchParams));
}

/** Next.js 16 passes dynamic route params as a promise. */
export type Params<K extends string> = { params: Promise<Record<K, string>> };
