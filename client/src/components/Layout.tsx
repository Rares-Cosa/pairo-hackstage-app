import { Link, NavLink, Outlet } from 'react-router';
import { getRole } from '@app/shared';
import { useAuth } from '../auth/AuthProvider';
import { APP_NAME, APP_TAGLINE } from '../config';
import { Button } from './ui';

export function Layout() {
  const { me, signOut } = useAuth();
  const onboarded = Boolean(me?.profile);
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-1.5 text-sm ${isActive ? 'bg-slate-100 font-medium text-slate-900' : 'text-slate-600 hover:text-slate-900'}`;

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-indigo-600">{APP_NAME}</span>
            <span className="hidden text-xs text-slate-500 sm:inline">{APP_TAGLINE}</span>
          </Link>
          <nav className="flex items-center gap-1">
            {onboarded && (
              <>
                <NavLink to="/dashboard" className={navClass}>Dashboard</NavLink>
                <NavLink to="/matches" end className={navClass}>Matches</NavLink>
              </>
            )}
            {me?.role && <span className="ml-2 hidden text-xs text-slate-500 md:inline">{getRole(me.role).label} · {me.user.email}</span>}
            <Button variant="ghost" onClick={() => void signOut()}>Sign out</Button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
