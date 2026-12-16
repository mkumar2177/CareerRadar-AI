import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { supabaseConfigured } from './lib/supabase';
import Shell from './components/Shell';

const AuthPage = lazy(() => import('./pages/AuthPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const OpportunitiesPage = lazy(() => import('./pages/OpportunitiesPage'));
const ApplicationsPage = lazy(() => import('./pages/ApplicationsPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const CalendarPage = lazy(() => import('./pages/CalendarPage'));
const SourcesPage = lazy(() => import('./pages/SourcesPage'));
const AssistantPage = lazy(() => import('./pages/AssistantPage'));

function ProtectedRoutes() {
  const { session, loading, error } = useAuth();

  if (!supabaseConfigured) {
    return (
      <main className="config-screen">
        <section className="auth-card">
          <div className="brand-mark">CR</div>
          <h1>Connect Supabase</h1>
          <p>Set the public project URL and publishable key in your local <code>.env</code>.</p>
          <code>VITE_SUPABASE_URL<br />VITE_SUPABASE_PUBLISHABLE_KEY</code>
        </section>
      </main>
    );
  }
  if (loading) return <div className="loading-screen">Restoring your secure session…</div>;
  if (error) return <div className="error-screen">Session error: {error}</div>;
  if (!session) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <Suspense fallback={<div className="loading-screen">Loading page…</div>}>
      <Routes>
        <Route path="/login" element={<AuthPage />} />
        <Route path="/reset-password" element={<AuthPage reset />} />
        <Route element={<ProtectedRoutes />}>
          <Route element={<Shell />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/discover" element={<OpportunitiesPage title="Discover Opportunities" />} />
            <Route path="/recommended" element={<OpportunitiesPage title="Recommended for Me" recommended />} />
            <Route path="/internships" element={<OpportunitiesPage title="Internships" category="internship" />} />
            <Route path="/jobs" element={<OpportunitiesPage title="Full-Time Jobs" category="job" />} />
            <Route path="/government" element={<OpportunitiesPage title="Government Opportunities" category="government" />} />
            <Route path="/research" element={<OpportunitiesPage title="Research Opportunities" category="research" />} />
            <Route path="/saved" element={<OpportunitiesPage title="Saved Opportunities" savedOnly />} />
            <Route path="/applications" element={<ApplicationsPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/notifications" element={<SettingsPage />} />
            <Route path="/sources" element={<SourcesPage title="Source Management" />} />
            <Route path="/health" element={<SourcesPage title="System Health" />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
