import { z } from 'zod';
import type { Answers, AnswerValue, Question, Questionnaire } from './types';

const DEFAULT_TEXT_MAX = 80;

function isRequired(q: Question): boolean {
  return q.required !== false;
}

function optionValues(q: { options: { value: string }[] }): [string, ...string[]] {
  return q.options.map((o) => o.value) as [string, ...string[]];
}

/** Zod schema for a single question's answer (undefined allowed when optional). */
export function questionSchema(q: Question): z.ZodType<AnswerValue | undefined> {
  let schema: z.ZodType<AnswerValue>;

  switch (q.type) {
    case 'text':
      schema = z
        .string()
        .trim()
        .min(1, 'Please fill this in')
        .max(q.maxLength ?? DEFAULT_TEXT_MAX, `Keep it under ${q.maxLength ?? DEFAULT_TEXT_MAX} characters`);
      break;

    case 'single':
      schema = z.enum(optionValues(q), { message: 'Pick one of the options' });
      break;

    case 'multi': {
      const min = q.min ?? (isRequired(q) ? 1 : 0);
      let arr = z
        .array(z.enum(optionValues(q), { message: 'Unknown option' }))
        .min(min, min === 1 ? 'Pick at least one' : `Pick at least ${min}`)
        .refine((v) => new Set(v).size === v.length, 'Duplicate options');
      if (q.max !== undefined) {
        const max = q.max;
        arr = arr.refine((v) => v.length <= max, `Pick at most ${max}`);
      }
      schema = arr;
      break;
    }

    case 'range':
      schema = z
        .object({ min: z.number(), max: z.number() })
        .refine((v) => v.min <= v.max, 'Minimum must not exceed maximum')
        .refine((v) => v.min >= q.min && v.max <= q.max, `Values must be between ${q.min} and ${q.max}`);
      break;
  }

  return isRequired(q) ? schema : schema.optional();
}

/** Zod schema for a full answers object. Unknown keys are stripped. */
export function buildAnswersSchema(questionnaire: Questionnaire): z.ZodType<Answers> {
  const shape: Record<string, z.ZodType<AnswerValue | undefined>> = {};
  for (const q of questionnaire.questions) shape[q.id] = questionSchema(q);
  return z.object(shape) as unknown as z.ZodType<Answers>;
}

export type ValidationResult =
  | { success: true; data: Answers }
  | { success: false; errors: Record<string, string> };

/** Validate a whole answers object. Errors are keyed by question id. */
export function validateAnswers(questionnaire: Questionnaire, input: unknown): ValidationResult {
  const result = buildAnswersSchema(questionnaire).safeParse(input);
  if (result.success) return { success: true, data: result.data };

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? '_root');
    errors[key] ??= issue.message;
  }
  return { success: false, errors };
}

/** Validate one answer (used by the client for step-by-step validation). Returns an error message or null. */
export function validateQuestion(q: Question, value: unknown): string | null {
  const result = questionSchema(q).safeParse(value);
  return result.success ? null : (result.error.issues[0]?.message ?? 'Invalid answer');
}
