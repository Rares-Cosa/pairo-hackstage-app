import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../auth/AuthProvider';
import { Button, Card, ErrorMessage } from '../components/ui';
import { APP_NAME, APP_TAGLINE } from '../config';
import { supabase } from '../lib/supabase';

type Mode = 'signin' | 'signup';

export function LoginPage() {
  const { configured, status } = useAuth();
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (status === 'ready' || status === 'error') return <Navigate to="/" replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    const { data, error } =
      mode === 'signin'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    setBusy(false);
    if (error) return setError(error.message);
    // With email confirmation enabled, sign-up returns no session until the link is clicked.
    if (mode === 'signup' && !data.session) setNotice('Check your inbox to confirm your email, then sign in.');
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-indigo-600">{APP_NAME}</h1>
          <p className="mt-1 text-slate-600">{APP_TAGLINE}</p>
        </div>
        <Card>
          {!configured ? (
            <ErrorMessage>
              Supabase isn’t configured. Copy <code>client/.env.example</code> to <code>client/.env</code> and fill in the keys.
            </ErrorMessage>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-1 text-sm">
                {(['signin', 'signup'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`rounded-md py-1.5 ${mode === m ? 'bg-white font-medium shadow-sm' : 'text-slate-600'}`}
                  >
                    {m === 'signin' ? 'Sign in' : 'Sign up'}
                  </button>
                ))}
              </div>
              <label className="block text-sm">
                <span className="text-slate-700">Email</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                />
              </label>
              <label className="block text-sm">
                <span className="text-slate-700">Password</span>
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                />
              </label>
              <ErrorMessage>{error}</ErrorMessage>
              {notice && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{notice}</p>}
              <Button type="submit" className="w-full" loading={busy || status === 'loading'}>
                {mode === 'signin' ? 'Sign in' : 'Create account'}
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
