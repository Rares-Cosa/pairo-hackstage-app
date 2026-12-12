import type { MeResponse } from '@app/shared';
import { Navigate, Outlet, useLocation } from 'react-router';
import { Button, CenteredMessage, Spinner } from '../components/ui';
import { useAuth } from './AuthProvider';

/** Where an incomplete user should be sent next, or null when onboarding is done. */
export function onboardingPath(me: MeResponse | null): string | null {
  if (!me?.role) return '/onboarding/role';
  if (!me.profile) return '/onboarding/questionnaire';
  return null;
}

/** Requires a signed-in user whose profile has loaded. */
export function RequireAuth() {
  const { status, error, refreshMe, signOut } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <CenteredMessage><Spinner /></CenteredMessage>;
  if (status === 'signedOut') return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (status === 'error') {
    return (
      <CenteredMessage>
        <p className="mb-4 text-red-700">Couldn’t load your profile: {error}</p>
        <div className="flex justify-center gap-2">
          <Button onClick={() => void refreshMe()}>Retry</Button>
          <Button variant="secondary" onClick={() => void signOut()}>Sign out</Button>
        </div>
      </CenteredMessage>
    );
  }
  return <Outlet />;
}

/** Requires a completed role + questionnaire; otherwise redirects to the next onboarding step. */
export function RequireOnboarded() {
  const { me } = useAuth();
  const next = onboardingPath(me);
  return next ? <Navigate to={next} replace /> : <Outlet />;
}
