/**
 * Questionnaires are plain data. The client renders them with ONE generic
 * <Questionnaire> component and the server validates answers against the
 * same config (see ./validation.ts). To add a question type:
 *   1. add it to the `Question` union below,
 *   2. handle it in validation.ts and describe.ts,
 *   3. add a renderer in client/src/components/questionnaire/renderers.
 */

export interface Option {
  value: string;
  label: string;
  /** Optional one-liner shown on "cards" display. */
  description?: string;
}

interface BaseQuestion {
  /** Key used in the answers object. Never rename once real users have answered. */
  id: string;
  title: string;
  help?: string;
  /** Defaults to true. */
  required?: boolean;
}

/** Short free-text input (names, handles). Keep these rare: the flow is click-based. */
export interface TextQuestion extends BaseQuestion {
  type: 'text';
  placeholder?: string;
  maxLength?: number;
}

export interface SingleChoiceQuestion extends BaseQuestion {
  type: 'single';
  options: Option[];
  display?: 'chips' | 'cards';
}

export interface MultiChoiceQuestion extends BaseQuestion {
  type: 'multi';
  options: Option[];
  display?: 'chips' | 'cards';
  /** Minimum selections when answered (defaults to 1 if required). */
  min?: number;
  max?: number;
}

/** Two-handle numeric range, stored as { min, max }. */
export interface RangeQuestion extends BaseQuestion {
  type: 'range';
  min: number;
  max: number;
  step: number;
  /** Shown next to values, e.g. "USD". */
  unit?: string;
  defaultValue?: RangeValue;
}

export type Question = TextQuestion | SingleChoiceQuestion | MultiChoiceQuestion | RangeQuestion;
export type QuestionType = Question['type'];

export interface Questionnaire {
  /** Bump when questions change in a breaking way (lets us migrate old answers later). */
  version: number;
  title: string;
  intro?: string;
  questions: Question[];
}

export interface RangeValue {
  min: number;
  max: number;
}

export type AnswerValue = string | string[] | RangeValue;
export type Answers = Record<string, AnswerValue>;
