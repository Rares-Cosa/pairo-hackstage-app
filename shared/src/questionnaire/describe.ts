import type { Answers, AnswerValue, Question, Questionnaire, RangeValue } from './types';

export interface DescribedAnswer {
  questionId: string;
  title: string;
  /** Human-readable value, e.g. "Music, Comedy" or "1,000 – 5,000 USD". */
  value: string;
}

function isRange(v: AnswerValue): v is RangeValue {
  return typeof v === 'object' && !Array.isArray(v);
}

function formatNumber(n: number): string {
  return n.toLocaleString('en-US');
}

function labelFor(q: Question, value: string): string {
  if (q.type !== 'single' && q.type !== 'multi') return value;
  return q.options.find((o) => o.value === value)?.label ?? value;
}

/** Format one answer for display (UI) or for prompts (AI). */
export function formatAnswer(q: Question, value: AnswerValue | undefined): string | null {
  if (value === undefined) return null;
  if (Array.isArray(value)) return value.length ? value.map((v) => labelFor(q, v)).join(', ') : null;
  if (isRange(value)) {
    const unit = q.type === 'range' && q.unit ? ` ${q.unit}` : '';
    return `${formatNumber(value.min)} – ${formatNumber(value.max)}${unit}`;
  }
  return value.trim() ? labelFor(q, value) : null;
}

/** Turn a raw answers object into ordered, labelled lines (skips unanswered questions). */
export function describeAnswers(questionnaire: Questionnaire, answers: Answers): DescribedAnswer[] {
  const lines: DescribedAnswer[] = [];
  for (const q of questionnaire.questions) {
    const value = formatAnswer(q, answers[q.id]);
    if (value) lines.push({ questionId: q.id, title: q.title, value });
  }
  return lines;
}

/** Plain-text block used inside AI prompts. */
export function answersToText(questionnaire: Questionnaire, answers: Answers): string {
  return describeAnswers(questionnaire, answers)
    .map((l) => `- ${l.title}: ${l.value}`)
    .join('\n');
}

// --- Typed getters (use after validation) ----------------------------------

export function answerText(answers: Answers, id: string): string | null {
  const v = answers[id];
  return typeof v === 'string' ? v : null;
}

export function answerList(answers: Answers, id: string): string[] {
  const v = answers[id];
  return Array.isArray(v) ? v : [];
}

export function answerRange(answers: Answers, id: string): RangeValue | null {
  const v = answers[id];
  return v !== undefined && isRange(v) ? v : null;
}
