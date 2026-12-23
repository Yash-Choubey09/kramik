import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Activity,
    ArrowRight,
    CalendarDays,
    ClipboardList,
    Clock3,
    Gauge,
    Search,
    Target,
    UserCircle2,
} from 'lucide-react';
import { useChildren } from '@/hooks/useChildren';
import { getEngineGoalId, getKramikEngine } from '@/lib/kramikEngine';

type TrajectoryFilter = 'ALL' | 'REVIEW' | 'REGRESSING' | 'PLATEAUED' | 'ACCELERATING' | 'MASTERED';

const PRESETS = [
    {
        id: 'quick',
        title: 'Quick 10m Drill',
        detail: '6 trials · Least-to-Most · High pace',
        methodology: 'least_to_most',
        trials: '6',
    },
    {
        id: 'standard',
        title: 'Standard Intervention',
        detail: '10 trials · Engine-matched methodology',
        methodology: 'auto',
        trials: '10',
    },
    {
        id: 'errorless',
        title: 'Errorless Scaffolding',
        detail: '12 trials · Most-to-Least prompt fading',
        methodology: 'most_to_least',
        trials: '12',
    },
    {
        id: 'generalization',
        title: 'Generalization Block',
        detail: '15 trials · Naturalistic incidental play',
        methodology: 'naturalistic',
        trials: '15',
    },
];

function trajectoryBadge(trajectory?: string) {
    switch (trajectory) {
        case 'ACCELERATING': return { label: 'Accelerating', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
        case 'REGRESSING': return { label: 'Regressing', className: 'bg-rose-50 text-rose-800 border-rose-200' };
        case 'PLATEAUED': return { label: 'Plateaued', className: 'bg-amber-50 text-amber-800 border-amber-200' };
        case 'MASTERED': return { label: 'Mastered', className: 'bg-sky-50 text-sky-800 border-sky-200' };
        default: return { label: 'Baseline', className: 'bg-[var(--cream)] text-[var(--muted)] border-[var(--ink-hairline)]' };
    }
}

export function AssistantHub() {
    const { children } = useChildren();
    const navigate = useNavigate();
    const [activePreset, setActivePreset] = useState(PRESETS[1]);
    const [filter, setFilter] = useState<TrajectoryFilter>('ALL');
    const [query, setQuery] = useState('');

    const engine = getKramikEngine();

    const goalEntries = useMemo(() => children.flatMap((child) => {
        if (child.goals.length === 0) return [];
        return child.goals.map((goal) => {
            const engineGoalId = getEngineGoalId(child.id, goal.text);
            const raw = engineGoalId ? engine.QuantumEngine.evaluateGoal(engineGoalId) : null;
            const telemetry = raw && !raw.error ? raw : null;
            const reviewFlags = telemetry?.indicators?.filter((i) => i.requiresReview).length ?? 0;
            return {
                child,
                goal,
                independence: telemetry?.currentIndependenceRate ?? 0,
                trajectory: telemetry?.trajectory,
                sessionsCount: telemetry?.sessionsCount ?? 0,
                latencyMean: telemetry?.latencyMetrics?.mean ?? 3,
                promptTier: (telemetry?.currentPromptTier as string | undefined) || 'Model',
                reviewFlags,
            };
        });
    }), [children, engine]);

    const filteredEntries = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return goalEntries.filter((entry) => {
            if (filter === 'REVIEW' && entry.reviewFlags === 0 && entry.trajectory !== 'REGRESSING' && entry.trajectory !== 'PLATEAUED') return false;
            if (filter !== 'ALL' && filter !== 'REVIEW' && entry.trajectory !== filter) return false;
            if (!needle) return true;
            return `${entry.child.name} ${entry.goal.text} ${entry.promptTier}`.toLowerCase().includes(needle);
        });
    }, [goalEntries, filter, query]);

    const openGenerator = (childId: string, goalId: string) => {
        const params = new URLSearchParams({
            goalId,
            methodology: activePreset.methodology,
            trials: activePreset.trials,
        });
        navigate(`/app/prepare/${childId}?${params.toString()}`);
    };

    const filterButtons: Array<{ id: TrajectoryFilter; label: string }> = [
        { id: 'ALL', label: `All goals (${goalEntries.length})` },
        { id: 'REVIEW', label: 'Needs review' },
        { id: 'REGRESSING', label: 'Regressing' },
        { id: 'PLATEAUED', label: 'Plateaued' },
        { id: 'ACCELERATING', label: 'Accelerating' },
        { id: 'MASTERED', label: 'Mastered' },
    ];

    return (
        <div className="space-y-6 pb-20">
            <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--ink-hairline)] pb-5">
                <div>
                    <h1 className="font-headline text-3xl sm:text-4xl font-extrabold text-[var(--ink)]">
                        Session Generator
                    </h1>
                    <p className="text-sm font-semibold text-[var(--muted)] mt-1">
                        Choose a session preset, pick any active learner goal, and generate a configured 3-phase blueprint with prompting steps and live handoff.
                    </p>
                </div>
                <button type="button" onClick={() => navigate('/app/studio')} className="action-secondary">
                    <CalendarDays size={16} /> Open Live Studio
                </button>
            </header>

            {/* Preset Selector Strip */}
            <section aria-label="Session presets">
                <div className="flex items-center justify-between mb-2.5">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                        Active Generator Preset
                    </h2>
                    <span className="text-xs font-semibold text-[var(--muted)]">
                        Applied when opening any goal below
                    </span>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {PRESETS.map((preset) => {
                        const selected = activePreset.id === preset.id;
                        return (
                            <motion.button
                                key={preset.id}
                                type="button"
                                whileTap={{ scale: 0.98 }}
                                aria-pressed={selected}
                                onClick={() => setActivePreset(preset)}
                                className={`relative text-left rounded-2xl border p-4 transition cursor-pointer overflow-hidden ${
                                    selected
                                        ? 'border-[var(--blue)] text-[var(--cream)] shadow-[var(--shadow-soft)]'
                                        : 'border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--ink)] hover:border-[var(--blue)]/50 kramik-interactive-card'
                                }`}
                            >
                                {selected && (
                                    <motion.span
                                        layoutId="kramik-preset-active-bg"
                                        className="absolute inset-0 kramik-command-surface"
                                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                                        style={{ zIndex: 0 }}
                                    />
                                )}
                                <div className="relative z-10 font-bold text-sm">{preset.title}</div>
                                <div className={`relative z-10 text-xs mt-1 ${selected ? 'text-[var(--cream-muted)]' : 'text-[var(--muted)]'}`}>
                                    {preset.detail}
                                </div>
                            </motion.button>
                        );
                    })}
                </div>
            </section>

            {/* Search & Trajectory Filters */}
            <section className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                    {filterButtons.map((btn) => (
                        <button
                            key={btn.id}
                            type="button"
                            aria-pressed={filter === btn.id}
                            onClick={() => setFilter(btn.id)}
                            className={`h-8 px-3 rounded-full border text-xs font-bold transition cursor-pointer ${
                                filter === btn.id
                                    ? 'bg-[var(--blue)] border-[var(--blue)] text-[var(--cream)]'
                                    : 'bg-[var(--surface-white)] border-[var(--ink-hairline)] text-[var(--muted)] hover:text-[var(--ink)]'
                            }`}
                        >
                            {btn.label}
                        </button>
                    ))}
                </div>
                <label className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search learner, goal, or tier"
                        aria-label="Search learner goals"
                        className="h-9 pl-8 pr-3 rounded-full border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-xs font-semibold text-[var(--ink)] w-56"
                    />
                </label>
            </section>

            {/* Goal List */}
            {children.length === 0 ? (
                <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] py-16 text-center">
                    <UserCircle2 size={44} className="mx-auto text-[var(--muted)] mb-3 opacity-60" />
                    <p className="font-bold text-[var(--ink)]">No learners enrolled yet.</p>
                    <p className="text-xs text-[var(--muted)] mt-1">Add a learner profile and goal to generate session plans.</p>
                    <button type="button" onClick={() => navigate('/app/students')} className="action-primary mt-4">
                        Go to Learners & IEPs
                    </button>
                </div>
            ) : filteredEntries.length === 0 ? (
                <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] py-12 text-center">
                    <p className="font-bold text-[var(--ink)]">No learner goals match your current filter.</p>
                    <button
                        type="button"
                        onClick={() => { setFilter('ALL'); setQuery(''); }}
                        className="mt-2 text-xs font-bold text-[var(--tomato-ink)] underline"
                    >
                        Reset filters
                    </button>
                </div>
            ) : (
                <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] overflow-hidden divide-y divide-[var(--ink-hairline)]">
                    {filteredEntries.map((entry) => {
                        const badge = trajectoryBadge(entry.trajectory);
                        return (
                            <div
                                key={`${entry.child.id}-${entry.goal.id}`}
                                className="p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center gap-4 hover:bg-[var(--cream)]/45 transition-colors"
                            >
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <div className="w-10 h-10 rounded-full bg-[var(--blue)] text-[var(--cream)] font-bold text-xs flex items-center justify-center shrink-0">
                                        {entry.child.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase()}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <strong className="text-[var(--ink)] text-sm">{entry.child.name}</strong>
                                            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${badge.className}`}>
                                                {badge.label}
                                            </span>
                                            {entry.reviewFlags > 0 && (
                                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full border bg-amber-100 border-amber-300 text-amber-900">
                                                    <span className="kramik-pulse-dot text-amber-600" aria-hidden="true" />
                                                    {entry.reviewFlags} review {entry.reviewFlags === 1 ? 'flag' : 'flags'}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm font-semibold text-[var(--ink)] mt-1 flex items-center gap-1.5">
                                            <Target size={13} className="text-[var(--tomato-ink)] shrink-0" />
                                            <span>{entry.goal.text}</span>
                                        </p>
                                        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-[11px] font-semibold text-[var(--muted)] tabular-nums">
                                            <span className="inline-flex items-center gap-1">
                                                <Activity size={12} /> {entry.independence}% independent
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Gauge size={12} /> Tier: {entry.promptTier}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Clock3 size={12} /> {entry.latencyMean}s avg latency
                                            </span>
                                            <span>{entry.sessionsCount} sessions logged</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => navigate(`/app/studio?childId=${entry.child.id}&goalId=${entry.goal.id}`)}
                                        className="h-9 px-3 rounded-xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--ink)] text-xs font-bold hover:bg-[var(--cream)] inline-flex items-center gap-1.5 cursor-pointer"
                                    >
                                        <CalendarDays size={14} /> Live Studio
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => openGenerator(entry.child.id, entry.goal.id)}
                                        className="kramik-sheen-btn h-9 px-4 rounded-xl bg-[var(--blue)] text-[var(--cream)] text-xs font-bold hover:bg-[var(--blue-ink)] active:scale-[0.98] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                                    >
                                        <ClipboardList size={14} /> <span>Generate with {activePreset.title.split(' ')[0]}</span> <ArrowRight size={14} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
