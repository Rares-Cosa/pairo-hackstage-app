import type { z } from 'zod';

/** Parse untrusted input with a zod schema; throws ZodError (→ 400) on failure. */
export function parse<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  return schema.parse(input);
}
