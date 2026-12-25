import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider, useAuth } from '@/context/AuthContext';

const Layout = lazy(() => import('@/components/Layout').then(module => ({ default: module.Layout })));
const LandingPage = lazy(() => import('@/pages/LandingPage').then(module => ({ default: module.LandingPage })));
const HomePage = lazy(() => import('@/pages/HomePage').then(module => ({ default: module.HomePage })));
const ChildGoalPage = lazy(() => import('@/pages/ChildGoalPage').then(module => ({ default: module.ChildGoalPage })));
const SessionPlanPage = lazy(() => import('@/pages/SessionPlanPage').then(module => ({ default: module.SessionPlanPage })));
const PostSessionPage = lazy(() => import('@/pages/PostSessionPage').then(module => ({ default: module.PostSessionPage })));
const TimelinePage = lazy(() => import('@/pages/TimelinePage').then(module => ({ default: module.TimelinePage })));
const ResourceStudioPage = lazy(() => import('@/pages/ResourceStudioPage').then(module => ({ default: module.ResourceStudioPage })));
const LoginPage = lazy(() => import('@/pages/LoginPage').then(module => ({ default: module.LoginPage })));
const SchoolAdminPage = lazy(() => import('@/pages/SchoolAdminPage').then(module => ({ default: module.SchoolAdminPage })));
const AssistantHub = lazy(() => import('@/pages/AssistantHub').then(module => ({ default: module.AssistantHub })));
const ReportsHub = lazy(() => import('@/pages/ReportsHub').then(module => ({ default: module.ReportsHub })));
const OverviewPage = lazy(() => import('@/pages/OverviewPage').then(module => ({ default: module.OverviewPage })));
const SessionStudioPage = lazy(() => import('@/pages/SessionStudioPage').then(module => ({ default: module.SessionStudioPage })));
const StudentsPage = lazy(() => import('@/pages/StudentsPage').then(module => ({ default: module.StudentsPage })));
const DailyLogPage = lazy(() => import('@/pages/DailyLogPage').then(module => ({ default: module.DailyLogPage })));
const ProgressPage = lazy(() => import('@/pages/ProgressPage').then(module => ({ default: module.ProgressPage })));

function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const { isAuthenticated } = useAuth();
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return <>{children}</>;
}

function RoleBasedHome() {
    const { role, childId } = useAuth();
    if (role === 'school') return <SchoolAdminPage />;
    if (role === 'parent') return childId
        ? <Navigate to={`/app/timeline/${childId}`} replace />
        : <div className="empty-state"><h2>No learner is linked yet</h2><p>Contact your school to connect your family account to a learner profile.</p></div>;
    return <HomePage />;
}

function PageMeta() {
    const location = useLocation();

    useEffect(() => {
        const path = location.pathname;
        const title = path === '/' ? 'KRAMIK — Individualized Learning Support'
            : path === '/login' ? 'Sign in — KRAMIK'
                : path.startsWith('/overview/') ? 'Explore inclusive education — KRAMIK'
                    : path.startsWith('/app') ? 'Intervention workspace — KRAMIK'
                        : 'KRAMIK — Every learner deserves a thoughtful next step';
        const description = path === '/' ? 'KRAMIK brings learner profiles, individualized goals, intervention planning, observations, and progress reports into one educator workspace.'
            : path === '/login' ? 'Sign in to the KRAMIK intervention workspace for educators, schools, and families.'
                : path.startsWith('/app') ? 'Plan, deliver, and reflect on individualized learner support in the KRAMIK workspace.'
                    : 'Explore KRAMIK resources for inclusive education and individualized learner support.';

        document.title = title;
        let descriptionTag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
        if (!descriptionTag) {
            descriptionTag = document.createElement('meta');
            descriptionTag.name = 'description';
            document.head.appendChild(descriptionTag);
        }
        descriptionTag.content = description;
    }, [location.pathname]);

    return null;
}

export default function App() {
    return (
        <MotionConfig reducedMotion="user">
            <AuthProvider>
                <BrowserRouter>
                <PageMeta />
                <div className="kramik-glass-backdrop" aria-hidden="true">
                    <span className="kramik-glass-orb kramik-glass-orb--1" />
                    <span className="kramik-glass-orb kramik-glass-orb--2" />
                    <span className="kramik-glass-orb kramik-glass-orb--3" />
                </div>
                <div className="kramik-glass-frame" aria-hidden="true">
                    <div className="kramik-glass-frame__bezel">
                        <span className="kramik-glass-frame__rim" />
                        <span className="kramik-glass-frame__glint kramik-glass-frame__glint--tl" />
                        <span className="kramik-glass-frame__glint kramik-glass-frame__glint--br" />
                    </div>
                </div>
                <Suspense fallback={<div className="route-loading" role="status" aria-live="polite">Opening KRAMIK…</div>}>
                  <Routes>
                    {/* Public */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<LoginPage />} />

                    {/* Internal Teacher App */}
                    <Route path="/app" element={
                        <ProtectedRoute>
                            <Layout />
                        </ProtectedRoute>
                    }>
                        <Route index element={<RoleBasedHome />} />
                        <Route path="child/:childId" element={<ChildGoalPage />} />
                        <Route path="students" element={<StudentsPage />} />
                        <Route path="assistant" element={<AssistantHub />} />
                        <Route path="studio" element={<SessionStudioPage />} />
                        <Route path="prepare/:childId" element={<SessionPlanPage />} />
                        <Route path="reports" element={<ReportsHub />} />
                        <Route path="daily-log" element={<DailyLogPage />} />
                        <Route path="progress/:childId" element={<ProgressPage />} />
                        <Route path="log/:childId" element={<PostSessionPage />} />
                        <Route path="timeline/:childId" element={<TimelinePage />} />
                        <Route path="resources" element={<ResourceStudioPage />} />
                        <Route path="*" element={<Navigate to="/app" replace />} />
                    </Route>

                    <Route path="/overview/:topic" element={<OverviewPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Suspense>
            </BrowserRouter>
        </AuthProvider>
        </MotionConfig>
    );
}
