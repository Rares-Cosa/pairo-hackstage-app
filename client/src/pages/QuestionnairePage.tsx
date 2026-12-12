import { getRole, type Answers } from '@app/shared';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthProvider';
import { Questionnaire } from '../components/questionnaire/Questionnaire';
import { ErrorMessage, PageHeader } from '../components/ui';
import { api, ApiError, errorMessage } from '../lib/api';

/** Onboarding questionnaire for the user's role. Also used to edit answers later. */
export function QuestionnairePage() {
  const { me, setMe } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>();

  if (!me?.role) return <Navigate to="/onboarding/role" replace />;
  const role = getRole(me.role);
  const editing = Boolean(me.profile);

  async function submit(answers: Answers) {
    setSubmitting(true);
    setError(null);
    try {
      setMe(await api.submitAnswers(role.id, answers));
      navigate('/dashboard');
    } catch (err) {
      const fields = err instanceof ApiError ? (err.details as { fields?: Record<string, string> } | undefined)?.fields : undefined;
      if (fields) setFieldErrors(fields);
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title={role.questionnaire.title}
        subtitle={role.questionnaire.intro}
        action={!editing && <Link to="/onboarding/role" className="text-sm text-indigo-600 hover:underline">Change role</Link>}
      />
      <Questionnaire
        config={role.questionnaire}
        initialAnswers={me.profile?.answers}
        submitting={submitting}
        serverErrors={fieldErrors}
        submitLabel={editing ? 'Save changes' : 'Finish'}
        onSubmit={(answers) => void submit(answers)}
      />
      <div className="mx-auto mt-4 max-w-2xl">
        <ErrorMessage>{error}</ErrorMessage>
      </div>
    </div>
  );
}
