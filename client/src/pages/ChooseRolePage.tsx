import { ROLE_LIST, type RoleId } from '@app/shared';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthProvider';
import { ErrorMessage, PageHeader, Spinner } from '../components/ui';
import { api, errorMessage } from '../lib/api';

/** Lists every role from the shared registry — new roles show up here automatically. */
export function ChooseRolePage() {
  const { me, setMe } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState<RoleId | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Role is locked once onboarding is complete.
  if (me?.profile) return <Navigate to="/dashboard" replace />;

  async function choose(role: RoleId) {
    setSaving(role);
    setError(null);
    try {
      setMe(await api.setRole(role));
      navigate('/onboarding/questionnaire');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(null);
    }
  }

  return (
    <div>
      <PageHeader title="How will you use the app?" subtitle="Pick the option that describes you best." />
      <div className="grid gap-4 sm:grid-cols-2">
        {ROLE_LIST.map((role) => (
          <button
            key={role.id}
            type="button"
            disabled={saving !== null}
            onClick={() => void choose(role.id)}
            className={`rounded-xl bg-white p-6 text-left shadow-sm ring-1 transition hover:ring-indigo-400 ${me?.role === role.id ? 'ring-2 ring-indigo-500' : 'ring-slate-200'}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold">I’m a {role.label.toLowerCase()}</span>
              {saving === role.id && <Spinner small />}
            </div>
            <p className="mt-2 text-sm text-slate-600">{role.tagline}</p>
          </button>
        ))}
      </div>
      <div className="mt-4">
        <ErrorMessage>{error}</ErrorMessage>
      </div>
    </div>
  );
}
