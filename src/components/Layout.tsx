import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';
import { useAuth } from '@/context/AuthContext';
import { LogOut, BookOpen, Layers, Sparkles, LineChart } from 'lucide-react';

export function Layout() {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout, role, currentSchool } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const tabs = role === 'teacher' ? [
        { name: 'IEP Manager', path: '/app', icon: <BookOpen size={18} /> },
        { name: 'AI Intervention Assistant', path: '/app/assistant', icon: <Sparkles size={18} /> },
        { name: 'Resource Studio', path: '/app/resources', icon: <Layers size={18} /> },
        { name: 'Parent Reports & Timelines', path: '/app/reports', icon: <LineChart size={18} /> },
    ] : [];

    return (
        <div className="min-h-screen bg-[var(--color-bg-base)] text-[var(--color-text)] transition-colors duration-300 flex flex-col font-sans">
            <header className="h-16 flex items-center justify-between px-6 border-b border-[var(--color-border)] border-opacity-50 no-print sticky top-0 bg-[var(--color-bg-base)] z-50 shadow-sm">
                <div className="flex gap-4 sm:gap-6 items-center">
                    <div className="flex items-center gap-2 mr-4 text-xs font-bold uppercase tracking-widest text-[var(--color-primary)]">
                        <img src="/logo.png" alt="Kramik Logo" className="h-5 object-contain" />
                        <span className="hidden sm:inline opacity-90 truncate max-w-[150px]">
                            {role === 'parent' ? 'Parent Analytics' : (currentSchool?.name || (role === 'school' ? 'Admin Portal' : 'Educator Workspace'))}
                        </span>
                    </div>

                    <div className="flex items-center gap-4 sm:gap-6">
                        {tabs.map((tab) => (
                            <button
                                key={tab.name}
                                onClick={() => navigate(tab.path)}
                                className={`flex items-center gap-2 text-sm font-semibold transition-colors ${location.pathname === tab.path || (tab.path === '/app' && location.pathname.includes('/child/'))
                                    ? 'text-[var(--color-primary)]'
                                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                                    }`}
                            >
                                {tab.icon} <span className="hidden sm:inline">{tab.name}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <ThemeToggle />
                    <button
                        onClick={handleLogout}
                        className="text-[var(--color-text-muted)] hover:text-[var(--color-danger)] transition-colors flex items-center gap-2 text-sm font-semibold"
                    >
                        <LogOut size={18} /> <span className="hidden sm:inline">Sign Out</span>
                    </button>
                </div>
            </header>

            <main className="flex-1 w-full max-w-7xl mx-auto relative px-4 sm:px-6 lg:px-8">
                <Outlet />
            </main>
        </div>
    );
}
