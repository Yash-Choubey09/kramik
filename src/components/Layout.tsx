import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Activity, BookOpen, ClipboardList, LineChart, LogOut,
    Menu, Search, ShieldCheck, Users, X, CalendarDays, NotebookPen,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BrandLogo } from './BrandLogo';

type WorkspaceLink = { label: string; path: string; icon: typeof Activity; exact?: boolean };

const ROLE_LABELS: Record<string, string> = {
    school_admin: 'School Administrator',
    class_teacher: 'Class Educator',
    subject_teacher: 'Subject Educator',
    academic_coordinator: 'Academic Coordinator',
    parent: 'Family Portal',
    therapist: 'Allied Therapist',
};

export function Layout() {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout, role, rawRole, currentSchool, currentTeacher, childId } = useAuth();
    const [mobileOpen, setMobileOpen] = useState(false);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const mobilePanelRef = useRef<HTMLElement>(null);

    const links: WorkspaceLink[] = role === 'parent'
        ? [{ label: rawRole === 'therapist' ? 'Clinical timeline' : 'Learner timeline', path: childId ? `/app/timeline/${childId}` : '/app', icon: LineChart, exact: true }]
        : role === 'school'
            ? [{ label: 'Institution overview', path: '/app', icon: ShieldCheck, exact: true }]
            : [
                { label: 'Dashboard', path: '/app', icon: Activity, exact: true },
                { label: 'Session Generator', path: '/app/assistant', icon: ClipboardList },
                { label: 'Live Studio', path: '/app/studio', icon: CalendarDays },
                { label: 'Learners & IEPs', path: '/app/students', icon: Users },
                { label: 'Daily Observations', path: '/app/daily-log', icon: NotebookPen },
                { label: 'Progress & Reports', path: '/app/reports', icon: LineChart },
                { label: 'Resources', path: '/app/resources', icon: BookOpen },
            ];

    const routeTitle = location.pathname.startsWith('/app/prepare/') ? 'Session Generator'
        : location.pathname.startsWith('/app/child/') ? 'Learners & IEPs'
            : location.pathname.startsWith('/app/log/') ? 'Daily Observations'
                : location.pathname.startsWith('/app/timeline/') || location.pathname.startsWith('/app/progress/')
                    ? (role === 'parent' ? (rawRole === 'therapist' ? 'Clinical timeline' : 'Learner timeline') : 'Progress & Reports')
                    : null;
    const activeTitle = routeTitle || links.find((link) => link.exact
        ? location.pathname === link.path || (link.path === '/app' && location.pathname.startsWith('/app/child/'))
        : location.pathname.startsWith(link.path))?.label || 'Workspace';

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const closeMenu = () => setMobileOpen(false);

    useEffect(() => {
        if (!mobileOpen) return;

        const previousOverflow = document.body.style.overflow;
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                closeMenu();
                return;
            }
            if (event.key !== 'Tab') return;

            const focusable = mobilePanelRef.current?.querySelectorAll<HTMLElement>(
                'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
            );
            if (!focusable?.length) return;

            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };

        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', handleKeyDown);
        closeButtonRef.current?.focus();

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener('keydown', handleKeyDown);
            menuButtonRef.current?.focus();
        };
    }, [mobileOpen]);

    const userDisplayName = currentTeacher?.name
        || (rawRole === 'therapist' ? 'Allied Therapist' : role === 'parent' ? 'Family Member' : 'School Administrator');
    const userRoleLabel = (rawRole && ROLE_LABELS[rawRole])
        || (role === 'teacher' ? 'Class Educator' : role === 'parent' ? 'Family' : 'Institution');
    const userInitial = userDisplayName.slice(0, 1).toUpperCase();

    const navigation = (
        <>
            <NavLink
                className="app-brand"
                to="/app"
                onClick={closeMenu}
                aria-label="KRAMIK workspace home"
            >
                <div className="app-brand-content">
                    <BrandLogo className="brand-logo--on-dark" />
                    <small>{userRoleLabel}</small>
                </div>
            </NavLink>

            <nav className="app-nav" aria-label="Workspace navigation">
                <p className="app-nav-heading">
                    {role === 'school'
                        ? 'Administration'
                        : role === 'parent'
                            ? (rawRole === 'therapist' ? 'Allied Care' : 'Family Portal')
                            : rawRole === 'academic_coordinator'
                                ? 'Coordinator Tools'
                                : 'Educator Tools'}
                </p>
                {links.map(({ label, path, icon: Icon, exact }) => {
                    const isActive = exact
                        ? location.pathname === path || (path === '/app' && location.pathname.startsWith('/app/child/'))
                        : location.pathname.startsWith(path);
                    return (
                        <NavLink
                            key={path}
                            to={path}
                            end={exact}
                            onClick={closeMenu}
                            className="app-nav-link app-nav-link--animated"
                            aria-label={label}
                        >
                            {isActive && (
                                <motion.span
                                    layoutId="kramik-sidebar-active-pill"
                                    className="app-nav-pill"
                                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                                />
                            )}
                            <Icon size={16} strokeWidth={2} aria-hidden="true" />
                            <span>{label}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <div className="app-side-bottom">
                <div className="app-user">
                    <span className="app-user-avatar" aria-hidden="true">
                        {userInitial}
                    </span>
                    <span>
                        <strong>{userDisplayName}</strong>
                        <small>{userRoleLabel}</small>
                    </span>
                </div>

                <button
                    type="button"
                    className="app-nav-link w-full mt-2"
                    onClick={handleLogout}
                    aria-label="Sign out"
                >
                    <LogOut size={16} strokeWidth={2} aria-hidden="true" />
                    <span>Sign out</span>
                </button>
            </div>
        </>
    );

    return (
        <div className="app-shell">
            <aside className="app-sidebar">
                {navigation}
            </aside>

            {mobileOpen && (
                <div
                    className="mobile-nav-overlay"
                    role="presentation"
                    onClick={closeMenu}
                >
                    <aside
                        ref={mobilePanelRef}
                        id="workspace-mobile-navigation"
                        className="app-sidebar mobile-nav-panel"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Mobile workspace navigation"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            ref={closeButtonRef}
                            type="button"
                            className="mobile-nav-trigger ml-auto mb-2"
                            aria-label="Close navigation"
                            onClick={closeMenu}
                        >
                            <X size={19} />
                        </button>
                        {navigation}
                    </aside>
                </div>
            )}

            <div className="app-main-column">
                <header className="app-topbar">
                    <div className="app-topbar-actions">
                        <button
                            ref={menuButtonRef}
                            type="button"
                            className="mobile-nav-trigger"
                            aria-label="Open navigation"
                            aria-expanded={mobileOpen}
                            aria-controls="workspace-mobile-navigation"
                            onClick={() => setMobileOpen(true)}
                        >
                            <Menu size={19} />
                        </button>
                        <div className="app-topbar-meta">
                            <b>{currentSchool?.name || 'KRAMIK'}</b>
                            <span aria-hidden="true">/</span>
                            <span>{activeTitle}</span>
                        </div>
                    </div>

                    <div className="app-topbar-actions" style={{ gap: '10px' }}>
                        <span className="status-chip hidden sm:inline-flex">
                            {userRoleLabel}
                        </span>
                        {role === 'teacher' && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => navigate('/app/assistant')}
                                    className="action-primary hidden md:inline-flex"
                                    style={{ minHeight: '38px', padding: '6px 14px', fontSize: '0.84rem' }}
                                >
                                    <ClipboardList size={15} strokeWidth={2.2} />
                                    <span>New session plan</span>
                                </button>
                                <button
                                    type="button"
                                    aria-label="Search learners"
                                    onClick={() => navigate('/app/students')}
                                    style={{
                                        display: 'inline-flex',
                                        width: '38px',
                                        height: '38px',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        border: '1.5px solid var(--ink-hairline)',
                                        borderRadius: '999px',
                                        background: 'var(--surface-white)',
                                        color: 'var(--ink)',
                                        cursor: 'pointer',
                                    }}
                                >
                                    <Search size={16} strokeWidth={2} />
                                </button>
                            </>
                        )}
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="action-secondary"
                            style={{ minHeight: '38px', padding: '6px 14px', fontSize: '0.84rem' }}
                            aria-label="Sign out of KRAMIK"
                        >
                            <LogOut size={15} strokeWidth={2.2} />
                            <span>Sign out</span>
                        </button>
                    </div>
                </header>

                <main className="app-main">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={location.pathname}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        >
                            <Outlet />
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
        </div>
    );
}
