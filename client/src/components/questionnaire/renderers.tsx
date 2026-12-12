/**
 * One renderer per question type. To add a type: add it to shared/src/questionnaire/types.ts,
 * write a renderer here, and register it in QUESTION_RENDERERS (TypeScript enforces completeness).
 */
import type {
  AnswerValue,
  MultiChoiceQuestion,
  Option,
  Question,
  QuestionType,
  RangeQuestion,
  RangeValue,
  SingleChoiceQuestion,
  TextQuestion,
} from '@app/shared';
import type { ComponentType, ReactNode } from 'react';

export interface RendererProps<Q extends Question = Question> {
  question: Q;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue | undefined) => void;
  /** Called when the user presses Enter in a text field. */
  onSubmit?: () => void;
}

function TextRenderer({ question, value, onChange, onSubmit }: RendererProps<TextQuestion>) {
  return (
    <input
      autoFocus
      type="text"
      className="w-full rounded-lg border border-slate-300 px-4 py-3 text-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
      placeholder={question.placeholder}
      maxLength={question.maxLength}
      value={typeof value === 'string' ? value : ''}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onSubmit?.();
      }}
    />
  );
}

function OptionButton({ option, selected, display, onClick }: { option: Option; selected: boolean; display: 'chips' | 'cards'; onClick: () => void }) {
  const state = selected
    ? 'bg-indigo-600 text-white ring-indigo-600'
    : 'bg-white text-slate-700 ring-slate-300 hover:ring-indigo-400';
  if (display === 'cards') {
    return (
      <button type="button" aria-pressed={selected} onClick={onClick} className={`rounded-xl p-4 text-left ring-1 transition ${state}`}>
        <div className="font-medium">{option.label}</div>
        {option.description && <div className={`mt-1 text-sm ${selected ? 'text-indigo-100' : 'text-slate-500'}`}>{option.description}</div>}
      </button>
    );
  }
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={`rounded-full px-4 py-2 text-sm ring-1 transition ${state}`}>
      {option.label}
    </button>
  );
}

function OptionGrid({ display, children }: { display: 'chips' | 'cards'; children: ReactNode }) {
  return <div className={display === 'cards' ? 'grid gap-3 sm:grid-cols-2' : 'flex flex-wrap gap-2'}>{children}</div>;
}

function SingleRenderer({ question, value, onChange }: RendererProps<SingleChoiceQuestion>) {
  const display = question.display ?? 'chips';
  return (
    <OptionGrid display={display}>
      {question.options.map((o) => (
        <OptionButton key={o.value} option={o} display={display} selected={value === o.value} onClick={() => onChange(o.value)} />
      ))}
    </OptionGrid>
  );
}

function MultiRenderer({ question, value, onChange }: RendererProps<MultiChoiceQuestion>) {
  const display = question.display ?? 'chips';
  const selected = Array.isArray(value) ? value : [];
  const toggle = (v: string) => {
    if (selected.includes(v)) return onChange(selected.filter((s) => s !== v));
    if (question.max !== undefined && selected.length >= question.max) return; // at limit
    onChange([...selected, v]);
  };
  return (
    <div>
      <OptionGrid display={display}>
        {question.options.map((o) => (
          <OptionButton key={o.value} option={o} display={display} selected={selected.includes(o.value)} onClick={() => toggle(o.value)} />
        ))}
      </OptionGrid>
      {question.max !== undefined && (
        <p className="mt-3 text-xs text-slate-500">{selected.length} / {question.max} selected</p>
      )}
    </div>
  );
}

function RangeRenderer({ question, value, onChange }: RendererProps<RangeQuestion>) {
  const current: RangeValue =
    value && typeof value === 'object' && !Array.isArray(value) ? value : { min: question.min, max: question.max };
  const fmt = (n: number) => `${n.toLocaleString('en-US')}${question.unit ? ` ${question.unit}` : ''}`;
  const slider = (label: string, key: keyof RangeValue) => (
    <label className="block">
      <span className="flex justify-between text-sm text-slate-600">
        <span>{label}</span>
        <span className="font-medium text-slate-900">{fmt(current[key])}</span>
      </span>
      <input
        type="range"
        className="mt-2 w-full accent-indigo-600"
        min={question.min}
        max={question.max}
        step={question.step}
        value={current[key]}
        onChange={(e) => {
          const n = Number(e.target.value);
          // Keep min <= max by pushing the other handle along.
          onChange(key === 'min' ? { min: n, max: Math.max(n, current.max) } : { min: Math.min(n, current.min), max: n });
        }}
      />
    </label>
  );
  return (
    <div className="space-y-5">
      <p className="text-center text-2xl font-semibold text-indigo-700">
        {fmt(current.min)} – {fmt(current.max)}
      </p>
      {slider('From', 'min')}
      {slider('To', 'max')}
    </div>
  );
}

export const QUESTION_RENDERERS: { [K in QuestionType]: ComponentType<RendererProps<Extract<Question, { type: K }>>> } = {
  text: TextRenderer,
  single: SingleRenderer,
  multi: MultiRenderer,
  range: RangeRenderer,
};

/** Starting value for a question that has no saved answer. */
export function initialValue(q: Question): AnswerValue | undefined {
  switch (q.type) {
    case 'text':
      return '';
    case 'single':
      return undefined;
    case 'multi':
      return [];
    case 'range':
      return q.defaultValue ?? { min: q.min, max: q.max };
  }
}

/** Clean a raw UI value before validation/submission (trim text, drop empty optional answers). */
export function normalizeValue(q: Question, value: AnswerValue | undefined): AnswerValue | undefined {
  if (typeof value === 'string') value = value.trim();
  const empty = value === '' || (Array.isArray(value) && value.length === 0);
  return empty && q.required === false ? undefined : value;
}
