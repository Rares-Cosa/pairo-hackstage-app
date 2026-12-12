import { getRole, type Match } from '@app/shared';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Button, Card, CenteredMessage, ErrorMessage, PageHeader, ScoreBadge, Spinner } from '../components/ui';
import { api, errorMessage } from '../lib/api';

export function MatchesPage() {
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.listMatches().then((r) => setMatches(r.matches)).catch((err) => setError(errorMessage(err)));
  }, []);

  async function refresh() {
    setRefreshing(true);
    setError(null);
    try {
      setMatches((await api.findMatches()).matches);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Your matches"
        subtitle="Ranked by Claude based on both profiles."
        action={<Button variant="secondary" onClick={() => void refresh()} loading={refreshing}>Find new matches</Button>}
      />
      <div className="mb-4">
        <ErrorMessage>{error}</ErrorMessage>
      </div>

      {matches === null && !error && <CenteredMessage><Spinner /></CenteredMessage>}
      {matches?.length === 0 && (
        <Card className="text-center text-slate-600">No matches yet. Click “Find new matches” to get started.</Card>
      )}

      <ul className="space-y-3">
        {matches?.map((m) => (
          <li key={m.id}>
            <Link to={`/matches/${m.id}`} className="block rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:ring-indigo-400">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-semibold">{m.candidate.displayName}</div>
                  <div className="text-xs uppercase tracking-wide text-slate-500">{getRole(m.candidate.role).label}</div>
                </div>
                <ScoreBadge score={m.score} />
              </div>
              <p className="mt-3 text-sm text-slate-700">{m.reason}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
