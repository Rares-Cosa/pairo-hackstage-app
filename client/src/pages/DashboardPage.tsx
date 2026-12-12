import { getRole } from '@app/shared';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthProvider';
import { ProfileSummary } from '../components/ProfileSummary';
import { Button, Card, ErrorMessage, PageHeader } from '../components/ui';
import { api, errorMessage } from '../lib/api';

export function DashboardPage() {
  const { me } = useAuth();
  const navigate = useNavigate();
  const [matchCount, setMatchCount] = useState<number | null>(null);
  const [finding, setFinding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.listMatches().then((r) => setMatchCount(r.matches.length)).catch(() => setMatchCount(null));
  }, []);

  if (!me?.role || !me.profile) return null; // guarded by RequireOnboarded
  const role = getRole(me.role);
  const targets = role.matchesWith.map((id) => getRole(id).pluralLabel.toLowerCase()).join(' and ');

  async function findMatches() {
    setFinding(true);
    setError(null);
    try {
      await api.findMatches();
      navigate('/matches');
    } catch (err) {
      setError(errorMessage(err));
      setFinding(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title={`Hi, ${me.profile.displayName}`} subtitle={`You’re set up as a ${role.label.toLowerCase()}.`} />

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Find your best matches</h2>
            <p className="mt-1 text-sm text-slate-600">Claude compares your profile with {targets} and ranks the best fits.</p>
          </div>
          <Button onClick={() => void findMatches()} loading={finding}>
            {finding ? 'Ranking matches…' : 'Find matches'}
          </Button>
        </div>
        {matchCount !== null && matchCount > 0 && (
          <p className="mt-4 text-sm">
            <Link to="/matches" className="text-indigo-600 hover:underline">View your {matchCount} saved matches →</Link>
          </p>
        )}
        <div className="mt-4">
          <ErrorMessage>{error}</ErrorMessage>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Your profile</h2>
          <Link to="/onboarding/questionnaire" className="text-sm text-indigo-600 hover:underline">Edit answers</Link>
        </div>
        <ProfileSummary profile={me.profile} />
      </Card>
    </div>
  );
}
