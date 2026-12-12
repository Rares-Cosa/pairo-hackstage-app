import { Navigate, Route, Routes } from 'react-router';
import { RequireAuth, RequireOnboarded } from './auth/guards';
import { Layout } from './components/Layout';
import { ChooseRolePage } from './pages/ChooseRolePage';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { MatchDetailPage } from './pages/MatchDetailPage';
import { MatchesPage } from './pages/MatchesPage';
import { QuestionnairePage } from './pages/QuestionnairePage';

/**
 * Flow: /login → /onboarding/role → /onboarding/questionnaire → /dashboard → /matches → /matches/:id
 * Guards redirect users to the right step automatically.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route path="/onboarding/role" element={<ChooseRolePage />} />
          <Route path="/onboarding/questionnaire" element={<QuestionnairePage />} />
          <Route element={<RequireOnboarded />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/matches" element={<MatchesPage />} />
            <Route path="/matches/:id" element={<MatchDetailPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
