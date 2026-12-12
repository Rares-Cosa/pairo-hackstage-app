import { validateQuestion, type Answers, type AnswerValue, type Question, type Questionnaire as QuestionnaireConfig } from '@app/shared';
import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { Button, Card, ErrorMessage } from '../ui';
import { initialValue, normalizeValue, QUESTION_RENDERERS, type RendererProps } from './renderers';

interface Props {
  config: QuestionnaireConfig;
  initialAnswers?: Answers;
  submitting?: boolean;
  /** Field errors from the server, keyed by question id. */
  serverErrors?: Record<string, string>;
  submitLabel?: string;
  onSubmit: (answers: Answers) => void;
}

/** Generic, config-driven questionnaire: one question per step. Works for every role. */
export function Questionnaire({ config, initialAnswers, submitting, serverErrors, submitLabel = 'Finish', onSubmit }: Props) {
  const questions = config.questions;
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, AnswerValue | undefined>>(() =>
    Object.fromEntries(questions.map((q) => [q.id, initialAnswers?.[q.id] ?? initialValue(q)])),
  );

  // Jump to the first question the server rejected.
  useEffect(() => {
    if (!serverErrors) return;
    const index = questions.findIndex((q) => serverErrors[q.id]);
    if (index >= 0) {
      setStep(index);
      setError(serverErrors[questions[index]!.id]!);
    }
  }, [serverErrors, questions]);

  const question = questions[step]!;
  const isLast = step === questions.length - 1;
  const Renderer = QUESTION_RENDERERS[question.type] as ComponentType<RendererProps<Question>>;
  const progress = useMemo(() => Math.round(((step + 1) / questions.length) * 100), [step, questions.length]);

  function collectAnswers(): Answers {
    const answers: Answers = {};
    for (const q of questions) {
      const v = normalizeValue(q, values[q.id]);
      if (v !== undefined) answers[q.id] = v;
    }
    return answers;
  }

  function next() {
    const problem = validateQuestion(question, normalizeValue(question, values[question.id]));
    if (problem) return setError(problem);
    setError(null);
    if (isLast) onSubmit(collectAnswers());
    else setStep(step + 1);
  }

  function back() {
    setError(null);
    setStep(Math.max(0, step - 1));
  }

  return (
    <Card className="mx-auto max-w-2xl">
      <div className="mb-6">
        <div className="mb-2 flex justify-between text-xs text-slate-500">
          <span>Question {step + 1} of {questions.length}</span>
          <span>{progress}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-100">
          <div className="h-1.5 rounded-full bg-indigo-500 transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <h2 className="text-xl font-semibold">{question.title}</h2>
      {question.help && <p className="mt-1 text-sm text-slate-500">{question.help}</p>}

      <div className="mt-6">
        <Renderer
          key={question.id}
          question={question}
          value={values[question.id]}
          onChange={(v) => {
            setValues((prev) => ({ ...prev, [question.id]: v }));
            setError(null);
          }}
          onSubmit={next}
        />
      </div>

      <div className="mt-4 min-h-10">
        <ErrorMessage>{error}</ErrorMessage>
      </div>

      <div className="mt-2 flex justify-between">
        <Button variant="ghost" onClick={back} disabled={step === 0 || submitting}>
          Back
        </Button>
        <Button onClick={next} loading={submitting}>
          {isLast ? submitLabel : question.required === false && normalizeValue(question, values[question.id]) === undefined ? 'Skip' : 'Next'}
        </Button>
      </div>
    </Card>
  );
}
