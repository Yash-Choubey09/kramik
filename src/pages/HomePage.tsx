import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Activity,
    AlertTriangle,
    ArrowRight,
    ArrowUpRight,
    CalendarDays,
    Check,
    ClipboardList,
    NotebookPen,
    Plus,
    Search,
    Target,
    TrendingUp,
    Users,
} from 'lucide-react';
import { useChildren } from '@/hooks/useChildren';
import { useAuth } from '@/context/AuthContext';
import { getEngineChildId, getEngineGoalId, getKramikEngine } from '@/lib/kramikEngine';

type SortBy = 'priority' | 'alpha' | 'independence';

const METHODOLOGIES = [
    { value: 'auto', label: 'Auto (Engine-matched)' },
    { value: 'least_to_most', label: 'Least-to-Most' },
    { value: 'constant_delay', label: 'Constant Time Delay' },
    { value: 'most_to_least', label: 'Most-to-Least (Errorless)' },
    { value: 'naturalistic', label: 'Naturalistic Play' },
];

const TRIAL_PRESETS = [
    { value: '6', label: '6 trials (~8m)' },
    { value: '10', label: '10 trials (~13m)' },
    { value: '15', label: '15 trials (~20m)' },
    { value: '20', label: '20 trials (~26m)' },
];

function trajectoryPriority(trajectory?: string, requiresReview?: boolean) {
    if (requiresReview) return 0;
    if (trajectory === 'REGRESSING') return 1;
    if (trajectory === 'PLATEAUED') return 2;
    if (!trajectory || trajectory === 'INSUFFICIENT_DATA') return 3;
    if (trajectory === 'ACCELERATING') return 4;
    if (trajectory === 'MASTERED') return 5;
    return 3;
}

function formatTrajectory(trajectory?: string) {
    switch (trajectory) {
        case 'ACCELERATING': return { label: 'Accelerating', tone: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
        case 'REGRESSING': return { label: 'Regressing', tone: 'bg-rose-50 text-rose-800 border-rose-200' };
        case 'PLATEAUED': return { label: 'Plateaued', tone: 'bg-amber-50 text-amber-800 border-amber-200' };
        case 'MASTERED': return { label: 'Mastered', tone: 'bg-sky-50 text-sky-800 border-sky-200' };
        default: return { label: 'Baseline', tone: 'bg-[var(--cream)] text-[var(--muted)] border-[var(--ink-hairline)]' };
    }
}

export function HomePage() {
    const { children, addChild } = useChildren();
    const { currentTeacher, currentSchool, rawRole } = useAuth();
    const navigate = useNavigate();

    // Quick Session Generator launcher state
    const [launchChildId, setLaunchChildId] = useState(children[0]?.id || '');
    const selectedLaunchChild = children.find((c) => c.id === launchChildId) || children[0];
    const [launchGoalId, setLaunchGoalId] = useState(selectedLaunchChild?.goals[0]?.id || '');
    const selectedLaunchGoal = selectedLaunchChild?.goals.find((g) => g.id === launchGoalId) || selectedLaunchChild?.goals[0];
    const [launchMethodology, setLaunchMethodology] = useState('auto');
    const [launchTrials, setLaunchTrials] = useState('10');

    // Add learner drawer state
    const [adding, setAdding] = useState(false);
    const [name, setName] = useState('');
    const [goalText, setGoalText] = useState('');
    const [formMessage, setFormMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Caseload table filters
    const [query, setQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortBy>('priority');
    const [onlyFlagged, setOnlyFlagged] = useState(false);

    const engine = getKramikEngine();

    const learnerIds = useMemo(() => new Set(
        children
            .map((child) => getEngineChildId(child.id))
            .filter((id): id is string => Boolean(id)),
    ), [children]);

    const recordedSessions = useMemo(
        () => engine.storage.db.sessions.filter((session) => learnerIds.has(session.studentId)),
        [engine, learnerIds],
    );

    const rows = useMemo(() => children.map((child) => {
        const primaryGoal = child.goals[0];
        const engineGoalId = primaryGoal ? getEngineGoalId(child.id, primaryGoal.text) : null;
        const telemetry = engineGoalId ? engine.QuantumEngine.evaluateGoal(engineGoalId) : null;
        const valid = telemetry && !telemetry.error ? telemetry : null;
        const reviewCount = valid?.indicators?.filter((i) => i.requiresReview).length ?? 0;
        const independence = valid?.currentIndependenceRate ?? 0;
        const sessionsCount = valid?.sessionsCount ?? 0;
        const promptTier = (valid?.currentPromptTier as string | undefined) || 'Unassessed';

        return {
            child,
            primaryGoal,
            trajectory: valid?.trajectory,
            independence,
            sessionsCount,
            reviewCount,
            promptTier,
            priority: trajectoryPriority(valid?.trajectory, reviewCount > 0),
        };
    }), [children, engine]);

    const caseloadStats = useMemo(() => {
        const withData = rows.filter((r) => r.sessionsCount > 0);
        const avgIndependence = withData.length
            ? Math.round(withData.reduce((sum, r) => sum + r.independence, 0) / withData.length)
            : 0;
        const reviewFlags = rows.reduce((sum, r) => sum + r.reviewCount, 0);
        const totalGoals = children.reduce((sum, c) => sum + c.goals.length, 0);
        return { avgIndependence, reviewFlags, totalGoals };
    }, [rows, children]);

    const visibleRows = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return rows
            .filter((row) => {
                if (onlyFlagged && row.reviewCount === 0 && row.trajectory !== 'REGRESSING' && row.trajectory !== 'PLATEAUED') {
                    return false;
                }
                if (!needle) return true;
                return `${row.child.name} ${row.child.goals.map((g) => g.text).join(' ')} ${row.promptTier}`
                    .toLowerCase()
                    .includes(needle);
            })
            .sort((a, b) => {
                if (sortBy === 'alpha') return a.child.name.localeCompare(b.child.name);
                if (sortBy === 'independence') return a.independence - b.independence;
                return a.priority - b.priority || a.independence - b.independence;
            });
    }, [rows, query, sortBy, onlyFlagged]);

    const handleLaunchPlan = (event: React.FormEvent) => {
        event.preventDefault();
        if (!selectedLaunchChild || !selectedLaunchGoal) return;
        const params = new URLSearchParams({
            goalId: selectedLaunchGoal.id,
            methodology: launchMethodology,
            trials: launchTrials,
        });
        navigate(`/app/prepare/${selectedLaunchChild.id}?${params.toString()}`);
    };

    const handleAdd = (event: React.FormEvent) => {
        event.preventDefault();
        if (!name.trim() || !goalText.trim()) {
            setFormMessage({ type: 'error', text: 'Enter both a learner name and a measurable first goal.' });
            return;
        }
        addChild(name.trim(), undefined, [goalText.trim()]);
        setName('');
        setGoalText('');
        setAdding(false);
        setFormMessage({ type: 'success', text: 'Learner profile added to your caseload.' });
    };

    return (
        <div className="space-y-6 pb-16">
            {/* Compact Command Header */}
            <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--ink-hairline)] pb-5">
                <div>
                    <h1 className="font-headline text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--ink)]">
                        {currentTeacher?.name ? `${currentTeacher.name.split(' ')[0]}’s Educator Portal` : 'Educator Portal'}
                    </h1>
                    <p className="text-sm font-semibold text-[var(--muted)] mt-1">
                        {currentSchool?.name || 'KRAMIK'} · {rawRole === 'academic_coordinator' ? 'Coordinator caseload' : 'Class educator workspace'} · {children.length} learners, {caseloadStats.totalGoals} active goals
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    <button type="button" className="action-primary" onClick={() => navigate('/app/assistant')}>
                        <ClipboardList size={16} /> Session Generator
                    </button>
                    <button type="button" className="action-secondary" onClick={() => navigate('/app/studio')}>
                        <CalendarDays size={16} /> Live Studio
                    </button>
                    <button type="button" className="action-secondary" onClick={() => setAdding((v) => !v)}>
                        <Plus size={16} /> Add Learner
                    </button>
                </div>
            </header>

            {formMessage && (
                <div
                    role={formMessage.type === 'error' ? 'alert' : 'status'}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold flex items-center justify-between ${
                        formMessage.type === 'success'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                >
                    <span>{formMessage.text}</span>
                    <button type="button" className="text-xs underline" onClick={() => setFormMessage(null)}>Dismiss</button>
                </div>
            )}

            {/* Inline Quick-Launch Session Generator */}
            <motion.section
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                aria-label="Quick Session Generator"
                className="kramik-command-surface rounded-2xl border border-[var(--ink-hairline)] text-[var(--cream)] p-5 sm:p-6 shadow-[var(--shadow-soft)]"
            >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                    <div>
                        <h2 className="font-headline text-xl sm:text-2xl font-extrabold text-[var(--cream)] flex items-center gap-2">
                            <ClipboardList size={20} className="text-[var(--sunflower)]" />
                            Quick Session Generator
                        </h2>
                        <p className="text-sm text-[var(--cream-muted)] mt-1">
                            Pick a learner, goal, prompting methodology, and trial target to build an executable session blueprint immediately.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate('/app/assistant')}
                        className="text-xs font-bold text-[var(--sunflower)] hover:underline inline-flex items-center gap-1"
                    >
                        Browse all goals & presets <ArrowUpRight size={14} />
                    </button>
                </div>

                {selectedLaunchChild && selectedLaunchGoal ? (
                    <form onSubmit={handleLaunchPlan} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[1.1fr_1.4fr_1fr_0.9fr_auto] gap-3 items-end">
                        <label className="block">
                            <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--cream-muted)] mb-1.5">Learner</span>
                            <select
                                value={selectedLaunchChild.id}
                                onChange={(e) => {
                                    const nextId = e.target.value;
                                    const nextChild = children.find((c) => c.id === nextId);
                                    setLaunchChildId(nextId);
                                    setLaunchGoalId(nextChild?.goals[0]?.id || '');
                                }}
                                className="w-full h-11 rounded-xl border border-white/20 bg-white/10 px-3 text-sm font-semibold text-[var(--cream)] focus:outline-none focus:ring-2 focus:ring-[var(--sunflower)]"
                            >
                                {children.map((c) => (
                                    <option key={c.id} value={c.id} className="text-[var(--ink)]">{c.name}</option>
                                ))}
                            </select>
                        </label>

                        <label className="block">
                            <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--cream-muted)] mb-1.5">Target Goal</span>
                            <select
                                value={selectedLaunchGoal.id}
                                onChange={(e) => setLaunchGoalId(e.target.value)}
                                className="w-full h-11 rounded-xl border border-white/20 bg-white/10 px-3 text-sm font-semibold text-[var(--cream)] focus:outline-none focus:ring-2 focus:ring-[var(--sunflower)]"
                            >
                                {selectedLaunchChild.goals.map((g) => (
                                    <option key={g.id} value={g.id} className="text-[var(--ink)]">{g.text}</option>
                                ))}
                            </select>
                        </label>

                        <label className="block">
                            <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--cream-muted)] mb-1.5">Methodology</span>
                            <select
                                value={launchMethodology}
                                onChange={(e) => setLaunchMethodology(e.target.value)}
                                className="w-full h-11 rounded-xl border border-white/20 bg-white/10 px-3 text-sm font-semibold text-[var(--cream)] focus:outline-none focus:ring-2 focus:ring-[var(--sunflower)]"
                            >
                                {METHODOLOGIES.map((m) => (
                                    <option key={m.value} value={m.value} className="text-[var(--ink)]">{m.label}</option>
                                ))}
                            </select>
                        </label>

                        <label className="block">
                            <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--cream-muted)] mb-1.5">Trials</span>
                            <select
                                value={launchTrials}
                                onChange={(e) => setLaunchTrials(e.target.value)}
                                className="w-full h-11 rounded-xl border border-white/20 bg-white/10 px-3 text-sm font-semibold text-[var(--cream)] focus:outline-none focus:ring-2 focus:ring-[var(--sunflower)]"
                            >
                                {TRIAL_PRESETS.map((t) => (
                                    <option key={t.value} value={t.value} className="text-[var(--ink)]">{t.label}</option>
                                ))}
                            </select>
                        </label>

                        <button
                            type="submit"
                            className="kramik-sheen-btn h-11 px-5 rounded-xl bg-[var(--sunflower)] text-[var(--ink)] font-extrabold text-sm hover:brightness-95 active:scale-[0.98] transition inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                        >
                            <span>Build Blueprint</span> <ArrowRight size={16} />
                        </button>
                    </form>
                ) : (
                    <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-[var(--cream-muted)]">
                        Add a learner with an active IEP goal to launch the Session Generator.
                    </div>
                )}
            </motion.section>

            {/* Optional Add Learner Form */}
            <AnimatePresence initial={false}>
            {adding && (
                <motion.form
                    key="add-learner-form"
                    initial={{ opacity: 0, height: 0, y: -8 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-5 space-y-4 overflow-hidden"
                    onSubmit={handleAdd}
                >
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="font-headline text-lg font-extrabold text-[var(--ink)]">Add a learner profile</h2>
                            <p className="text-xs text-[var(--muted)]">Create a record with one measurable goal so it appears in the Session Generator immediately.</p>
                        </div>
                        <button type="button" className="text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)]" onClick={() => setAdding(false)}>Cancel</button>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                        <label className="block">
                            <span className="block text-xs font-bold text-[var(--muted)] mb-1">Learner name</span>
                            <input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                placeholder="e.g. Aarav Sharma"
                                className="w-full h-10 rounded-xl border border-[var(--ink-hairline)] bg-[var(--cream)] px-3 text-sm text-[var(--ink)]"
                            />
                        </label>
                        <label className="block">
                            <span className="block text-xs font-bold text-[var(--muted)] mb-1">First measurable goal</span>
                            <input
                                value={goalText}
                                onChange={(e) => setGoalText(e.target.value)}
                                required
                                placeholder="e.g. Respond to name within 3 seconds across 4/5 trials"
                                className="w-full h-10 rounded-xl border border-[var(--ink-hairline)] bg-[var(--cream)] px-3 text-sm text-[var(--ink)]"
                            />
                        </label>
                    </div>
                    <button className="action-primary kramik-sheen-btn" type="submit" disabled={!name.trim() || !goalText.trim()}>
                        <Check size={16} /> <span>Save learner</span>
                    </button>
                </motion.form>
            )}
            </AnimatePresence>

            {/* Flat Operational Summary Strip */}
            <section
                aria-label="Caseload telemetry"
                className="grid grid-cols-2 lg:grid-cols-4 border-y border-[var(--ink-hairline)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--ink-hairline)] bg-[var(--surface-white)] rounded-2xl border"
            >
                <div className="p-4 sm:p-5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--muted)]">
                        <Users size={14} /> Active Learners
                    </div>
                    <div className="font-headline text-2xl sm:text-3xl font-extrabold text-[var(--ink)] tabular-nums mt-1">{children.length}</div>
                    <div className="text-xs text-[var(--muted)] mt-0.5">{caseloadStats.totalGoals} total IEP goals</div>
                </div>
                <div className="p-4 sm:p-5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--muted)]">
                        <Activity size={14} /> Recorded Sessions
                    </div>
                    <div className="font-headline text-2xl sm:text-3xl font-extrabold text-[var(--ink)] tabular-nums mt-1">{recordedSessions.length}</div>
                    <div className="text-xs text-[var(--muted)] mt-0.5">Engine-backed history</div>
                </div>
                <div className="p-4 sm:p-5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--muted)]">
                        <TrendingUp size={14} /> Avg Independence
                    </div>
                    <div className="font-headline text-2xl sm:text-3xl font-extrabold text-[var(--ink)] tabular-nums mt-1">{caseloadStats.avgIndependence}%</div>
                    <div className="text-xs text-[var(--muted)] mt-0.5">Across assessed primary goals</div>
                </div>
                <div className="p-4 sm:p-5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--muted)]">
                        <AlertTriangle size={14} /> Review Flags
                    </div>
                    <div className={`font-headline text-2xl sm:text-3xl font-extrabold tabular-nums mt-1 ${caseloadStats.reviewFlags > 0 ? 'text-amber-700' : 'text-[var(--ink)]'}`}>
                        {caseloadStats.reviewFlags}
                    </div>
                    <div className="text-xs text-[var(--muted)] mt-0.5">Regressing, plateau, or fatigue cues</div>
                </div>
            </section>

            {/* Caseload Triage Table */}
            <section className="space-y-3" aria-label="Learner triage and quick actions">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="font-headline text-xl font-extrabold text-[var(--ink)]">Caseload Queue</h2>
                        <p className="text-xs text-[var(--muted)]">Sorted by intervention priority. Jump straight to a session blueprint, live trial studio, or daily observation.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <label className="relative">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                            <input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Filter learners or goals"
                                aria-label="Filter learners or goals"
                                className="h-9 pl-8 pr-3 rounded-full border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-xs font-semibold text-[var(--ink)] w-48"
                            />
                        </label>
                        <button
                            type="button"
                            onClick={() => setOnlyFlagged((v) => !v)}
                            aria-pressed={onlyFlagged}
                            className={`h-9 px-3 rounded-full border text-xs font-bold cursor-pointer transition ${
                                onlyFlagged
                                    ? 'bg-amber-100 border-amber-300 text-amber-900'
                                    : 'bg-[var(--surface-white)] border-[var(--ink-hairline)] text-[var(--muted)] hover:text-[var(--ink)]'
                            }`}
                        >
                            Needs review only
                        </button>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as SortBy)}
                            aria-label="Sort learners"
                            className="h-9 px-3 rounded-full border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-xs font-bold text-[var(--ink)]"
                        >
                            <option value="priority">Sort: Priority</option>
                            <option value="independence">Sort: Lowest independence</option>
                            <option value="alpha">Sort: Name (A–Z)</option>
                        </select>
                    </div>
                </div>

                {visibleRows.length === 0 ? (
                    <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-10 text-center">
                        <p className="font-bold text-[var(--ink)]">No learners match these filters.</p>
                        <button
                            type="button"
                            onClick={() => { setQuery(''); setOnlyFlagged(false); }}
                            className="mt-3 text-xs font-bold text-[var(--tomato-ink)] underline"
                        >
                            Clear filters
                        </button>
                    </div>
                ) : (
                    <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] overflow-hidden divide-y divide-[var(--ink-hairline)]">
                        {visibleRows.map(({ child, primaryGoal, trajectory, independence, sessionsCount, reviewCount, promptTier }) => {
                            const badge = formatTrajectory(trajectory);
                            return (
                                <div
                                    key={child.id}
                                    className="p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center gap-4 hover:bg-[var(--cream)]/45 transition-colors"
                                >
                                    <div className="flex items-start gap-3 flex-1 min-w-0">
                                        <button
                                            type="button"
                                            onClick={() => navigate(`/app/child/${child.id}`)}
                                            className="w-10 h-10 rounded-full bg-[var(--blue)] text-[var(--cream)] font-bold text-xs flex items-center justify-center shrink-0 cursor-pointer"
                                            aria-label={`Open ${child.name}'s IEP profile`}
                                        >
                                            {child.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase()}
                                        </button>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/app/child/${child.id}`)}
                                                    className="font-bold text-[var(--ink)] hover:underline text-left cursor-pointer"
                                                >
                                                    {child.name}
                                                </button>
                                                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${badge.tone}`}>
                                                    {badge.label}
                                                </span>
                                                {reviewCount > 0 && (
                                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full border bg-amber-100 border-amber-300 text-amber-900">
                                                        <span className="kramik-pulse-dot text-amber-600" aria-hidden="true" />
                                                        {reviewCount} review {reviewCount === 1 ? 'flag' : 'flags'}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-[var(--muted)] mt-1 truncate">
                                                <Target size={12} className="inline mr-1 -mt-0.5" />
                                                {primaryGoal?.text || 'No active IEP goal'}
                                            </p>
                                            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-[11px] font-semibold text-[var(--muted)] tabular-nums">
                                                <span>Independence: <strong className="text-[var(--ink)]">{independence}%</strong></span>
                                                <span>Tier: <strong className="text-[var(--ink)]">{promptTier}</strong></span>
                                                <span>Sessions: <strong className="text-[var(--ink)]">{sessionsCount}</strong></span>
                                                <span>Goals: <strong className="text-[var(--ink)]">{child.goals.length}</strong></span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                                        {primaryGoal && (
                                            <button
                                                type="button"
                                                onClick={() => navigate(`/app/prepare/${child.id}?goalId=${primaryGoal.id}`)}
                                                className="h-9 px-3.5 rounded-xl bg-[var(--blue)] text-[var(--cream)] text-xs font-bold hover:bg-[var(--blue-ink)] inline-flex items-center gap-1.5 cursor-pointer"
                                            >
                                                <ClipboardList size={14} /> Generate Plan
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => navigate(`/app/studio?childId=${child.id}${primaryGoal ? `&goalId=${primaryGoal.id}` : ''}`)}
                                            className="h-9 px-3 rounded-xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--ink)] text-xs font-bold hover:bg-[var(--cream)] inline-flex items-center gap-1.5 cursor-pointer"
                                        >
                                            <CalendarDays size={14} /> Studio
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => navigate(`/app/log/${child.id}`)}
                                            className="h-9 px-3 rounded-xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--ink)] text-xs font-bold hover:bg-[var(--cream)] inline-flex items-center gap-1.5 cursor-pointer"
                                        >
                                            <NotebookPen size={14} /> Log
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}
