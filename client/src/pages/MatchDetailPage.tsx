import { getRole, type MatchDetail, type Pitch } from '@app/shared';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ProfileSummary } from '../components/ProfileSummary';
import { Button, Card, CenteredMessage, ErrorMessage, ScoreBadge, Spinner } from '../components/ui';
import { api, errorMessage } from '../lib/api';

function PitchCard({ pitch }: { pitch: Pitch }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    await navigator.clipboard.writeText(`${pitch.subject}\n\n${pitch.body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-wide text-slate-500">Subject</div>
          <h3 className="font-semibold">{pitch.subject}</h3>
        </div>
        <Button variant="secondary" onClick={() => void copy()}>{copied ? 'Copied!' : 'Copy'}</Button>
      </div>
      <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{pitch.body}</p>
      {pitch.keyPoints.length > 0 && (
        <ul className="mt-4 list-disc space-y-1 border-t border-slate-100 pt-4 pl-5 text-sm text-slate-600">
          {pitch.keyPoints.map((p, i) => <li key={i}>{p}</li>)}
        </ul>
      )}
      <p className="mt-4 text-xs text-slate-400">Drafted {new Date(pitch.createdAt).toLocaleString()}</p>
    </Card>
  );
}

export function MatchDetailPage() {
  const { id = '' } = useParams();
  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    api.getMatch(id).then(setMatch).catch((err) => setError(errorMessage(err)));
  }, [id]);

  async function generatePitch() {
    if (!match) return;
    setGenerating(true);
    setError(null);
    try {
      const pitch = await api.generatePitch(match.id);
      setMatch({ ...match, pitches: [pitch, ...match.pitches] });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setGenerating(false);
    }
  }

  if (!match) {
    return <CenteredMessage>{error ? <ErrorMessage>{error}</ErrorMessage> : <Spinner />}</CenteredMessage>;
  }

  return (
    <div className="space-y-6">
      <Link to="/matches" className="text-sm text-indigo-600 hover:underline">← All matches</Link>

      <Card>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">{match.candidate.displayName}</h1>
            <div className="text-xs uppercase tracking-wide text-slate-500">
              {getRole(match.candidate.role).label}{match.candidate.isDemo && ' · demo profile'}
            </div>
          </div>
          <ScoreBadge score={match.score} />
        </div>
        <p className="mt-4 rounded-lg bg-indigo-50 p-4 text-sm text-indigo-900">{match.reason}</p>
        <div className="mt-6">
          <ProfileSummary profile={match.candidate} hideName />
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">Partnership pitch</h2>
        <Button onClick={() => void generatePitch()} loading={generating}>
          {generating ? 'Drafting…' : match.pitches.length ? 'Generate another pitch' : 'Generate pitch'}
        </Button>
      </div>
      <ErrorMessage>{error}</ErrorMessage>
      {match.pitches.length === 0 && !generating && (
        <p className="text-sm text-slate-600">Claude will draft a first message to {match.candidate.displayName} based on both profiles.</p>
      )}
      <div className="space-y-4">
        {match.pitches.map((p) => <PitchCard key={p.id} pitch={p} />)}
      </div>
    </div>
  );
}
