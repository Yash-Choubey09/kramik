import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { LandingPage } from '@/pages/LandingPage';
import { HomePage } from '@/pages/HomePage';
import { ChildGoalPage } from '@/pages/ChildGoalPage';
import { SessionPlanPage } from '@/pages/SessionPlanPage';
import { PostSessionPage } from '@/pages/PostSessionPage';
import { TimelinePage } from '@/pages/TimelinePage';
import { ResourceStudioPage } from '@/pages/ResourceStudioPage';
import { LoginPage } from '@/pages/LoginPage';
import { SchoolAdminPage } from '@/pages/SchoolAdminPage';
import { AssistantHub } from '@/pages/AssistantHub';
import { ReportsHub } from '@/pages/ReportsHub';
import { OverviewPage } from '@/pages/OverviewPage';
import { AuthProvider, useAuth } from '@/context/AuthContext';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const { isAuthenticated } = useAuth();
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return <>{children}</>;
}

function RoleBasedHome() {
    const { role, childId } = useAuth();
    if (role === 'school') return <SchoolAdminPage />;
    if (role === 'parent') return <Navigate to={`/app/timeline/${childId}`} replace />;
    return <HomePage />;
}

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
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
                        <Route path="assistant" element={<AssistantHub />} />
                        <Route path="prepare/:childId" element={<SessionPlanPage />} />
                        <Route path="reports" element={<ReportsHub />} />
                        <Route path="log/:childId" element={<PostSessionPage />} />
                        <Route path="timeline/:childId" element={<TimelinePage />} />
                        <Route path="resources" element={<ResourceStudioPage />} />
                        <Route path="*" element={<Navigate to="/app" replace />} />
                    </Route>

                    <Route path="/overview/:topic" element={<OverviewPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}
