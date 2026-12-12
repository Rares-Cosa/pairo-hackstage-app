import type { MeResponse } from '@app/shared';
import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, errorMessage } from '../lib/api';
import { supabase } from '../lib/supabase';

type Status = 'loading' | 'signedOut' | 'ready' | 'error';

interface AuthContextValue {
  /** False when client/.env is missing Supabase keys. */
  configured: boolean;
  status: Status;
  session: Session | null;
  /** The user's role + role profile, from GET /api/profiles/me. */
  me: MeResponse | null;
  error: string | null;
  refreshMe: () => Promise<void>;
  setMe: (me: MeResponse) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [me, setMe] = useState<MeResponse | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState<string | null>(null);

  // Track the Supabase session.
  useEffect(() => {
    if (!supabase) {
      // Not configured: behave as signed out so /login can show setup instructions.
      setSessionLoaded(true);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionLoaded(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id ?? null;

  const refreshMe = useCallback(async () => {
    if (!userId) return;
    setStatus('loading');
    try {
      setMe(await api.me());
      setError(null);
      setStatus('ready');
    } catch (err) {
      setError(errorMessage(err));
      setStatus('error');
    }
  }, [userId]);

  // Load the profile whenever the signed-in user changes (not on every token refresh).
  useEffect(() => {
    if (!sessionLoaded) return;
    if (!userId) {
      setMe(null);
      setStatus('signedOut');
      return;
    }
    void refreshMe();
  }, [sessionLoaded, userId, refreshMe]);

  const value = useMemo<AuthContextValue>(
    () => ({
      configured: Boolean(supabase),
      status,
      session,
      me,
      error,
      refreshMe,
      setMe,
      signOut: async () => {
        await supabase?.auth.signOut();
      },
    }),
    [status, session, me, error, refreshMe],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
