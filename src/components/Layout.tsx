import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
    Activity, BookOpen, ClipboardList, LineChart, LogOut,
    Menu, ShieldCheck, Users, X, CalendarDays, NotebookPen,
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { useAuth } from '@/context/AuthContext';
import { BrandMark } from './BrandMark';

type WorkspaceLink = { label: string; path: string; icon: typeof Activity; exact?: boolean };

export function Layout() {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout, role, currentSchool, currentTeacher, childId } = useAuth();
    const [mobileOpen, setMobileOpen] = useState(false);

    const links: WorkspaceLink[] = role === 'parent'
        ? [{ label: 'Learner timeline', path: childId ? `/app/timeline/${childId}` : '/app', icon: LineChart, exact: true }]
        : role === 'school'
            ? [{ label: 'Institution overview', path: '/app', icon: ShieldCheck, exact: true }]
            : [
                { label: 'Overview', path: '/app', icon: Activity, exact: true },
                { label: 'Learners', path: '/app/students', icon: Users },
                { label: 'Interventions', path: '/app/assistant', icon: ClipboardList },
                { label: 'Sessions', path: '/app/studio', icon: CalendarDays },
                { label: 'Observations', path: '/app/daily-log', icon: NotebookPen },
                { label: 'Progress & reports', path: '/app/reports', icon: LineChart },
                { label: 'Resources', path: '/app/resources', icon: BookOpen },
            ];

    const routeTitle = location.pathname.startsWith('/app/prepare/') ? 'Session planning'
        : location.pathname.startsWith('/app/child/') ? 'Learners'
            : location.pathname.startsWith('/app/log/') ? 'Observations'
                : location.pathname.startsWith('/app/timeline/') || location.pathname.startsWith('/app/progress/')
                    ? (role === 'parent' ? 'Learner timeline' : 'Progress & reports')
                    : null;
    const activeTitle = routeTitle || links.find((link) => link.exact
        ? location.pathname === link.path || (link.path === '/app' && location.pathname.startsWith('/app/child/'))
        : location.pathname.startsWith(link.path))?.label || 'Workspace';

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const closeMenu = () => setMobileOpen(false);
    const navigation = (
        <>
            <div className="app-brand">
                <BrandMark />
                <span>Kramik<small>Intervention workspace</small></span>
            </div>
            <nav className="app-nav" aria-label="Workspace navigation">
                <p className="app-nav-heading">Workspace</p>
                {links.map(({ label, path, icon: Icon, exact }) => (
                    <NavLink
                        key={path}
                        to={path}
                        end={exact}
                        onClick={closeMenu}
                        className="app-nav-link"
                        aria-label={label}
                    >
                        <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>
            <div className="app-side-bottom">
                {role === 'school' && <div className="app-nav-heading">Administration</div>}
                <button type="button" className="app-nav-link" onClick={handleLogout}>
                    <LogOut size={17} strokeWidth={1.8} aria-hidden="true" />
                    <span>Sign out</span>
                </button>
                <div className="app-user">
                    <span className="app-user-avatar" aria-hidden="true">
                        {(currentTeacher?.name || (role === 'parent' ? 'Parent' : 'Admin')).slice(0, 1).toUpperCase()}
                    </span>
                    <span>
                        <strong>{currentTeacher?.name || (role === 'parent' ? 'Parent access' : 'School administrator')}</strong>
                        <small>{role === 'teacher' ? 'Educator' : role === 'parent' ? 'Family' : 'Institution'}</small>
                    </span>
                </div>
            </div>
        </>
    );

    return (
        <div className="app-shell">
            <aside className="app-sidebar">{navigation}</aside>
            {mobileOpen && (
                <div className="mobile-nav-overlay" role="presentation" onClick={closeMenu}>
                    <aside className="app-sidebar mobile-nav-panel" aria-label="Mobile workspace navigation" onClick={(event) => event.stopPropagation()}>
                        <button type="button" className="mobile-nav-trigger" aria-label="Close navigation" onClick={closeMenu}>
                            <X size={19} />
                        </button>
                        {navigation}
                    </aside>
                </div>
            )}
            <div className="app-main-column">
                <header className="app-topbar">
                    <div className="app-topbar-actions">
                        <button type="button" className="mobile-nav-trigger" aria-label="Open navigation" onClick={() => setMobileOpen(true)}>
                            <Menu size={19} />
                        </button>
                        <div className="app-topbar-meta">
                            <b>{currentSchool?.name || 'Kramik workspace'}</b>
                            <span aria-hidden="true">/</span>
                            <span>{activeTitle}</span>
                        </div>
                    </div>
                    <div className="app-topbar-actions">
                        <ThemeToggle />
                    </div>
                </header>
                <main className="app-main"><Outlet /></main>
            </div>
        </div>
    );
}

