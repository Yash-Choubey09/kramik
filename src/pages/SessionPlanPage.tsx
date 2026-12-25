import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
    AlertCircle,
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    Clock3,
    NotebookPen,
    Play,
    Printer,
    SlidersHorizontal,
    Target,
} from 'lucide-react';
import { useChildren } from '@/hooks/useChildren';
import { ExportButtons } from '@/components/ExportButtons';
import { getEngineChildId, getEngineGoalId, getKramikEngine } from '@/lib/kramikEngine';

type Methodology = 'auto' | 'least_to_most' | 'constant_delay' | 'most_to_least' | 'naturalistic';

interface GeneratedBlueprint {
    studentName: string;
    age?: number;
    diagnosis?: string;
    goalTitle: string;
    domain: string;
    targetSkill: string;
    recommendedStrategy: string;
    methodology: string;
    personalizedHabitsApplied: string[];
    accommodationsApplied: string[];
    teacherDirectives: string;
    teacherConfig: {
        methodology: string;
        targetTrials: number;
        waitTimeSeconds: number;
        reinforcementRatio: string;
        accommodations: string[];
        habitsApplied: string[];
        teacherCommand: string;
    };
    sessionBlueprint: {
        warmup: {
            activity: string;
            duration: string;
            materials: string[];
            promptApproach: string;
        };
        coreIntervention: {
            activity: string;
            duration: string;
            trialsTarget: number;
            reinforcementRatio: string;
            promptingSequence: string[];
        };
        cooldown: {
            activity: string;
            duration: string;
            sensoryConsideration: string;
        };
    };
    explainableAdaptations: string[];
    quantumInsights: {
        trajectory?: string;
        sessionQualityScore?: number;
        fadingVelocityPct?: number;
        currentIndependenceRate?: number;
        currentPromptTier?: string;
        sessionsCount?: number;
        totalTrials?: number;
        confidenceBand?: string;
        latencyMetrics?: { mean: number; stdDev: number; trend: string };
        indicators?: Array<{ result: string; recommendation: string; requiresReview?: boolean }>;
    };
}

const METHODOLOGY_OPTIONS: Array<{ value: Methodology; label: string; note: string }> = [
    { value: 'auto', label: 'Auto (Engine-matched)', note: 'Selects protocol from current trajectory and mastery state.' },
    { value: 'least_to_most', label: 'Least-to-Most', note: 'Start independent, add minimal cue only after pause.' },
    { value: 'constant_delay', label: 'Constant Time Delay', note: 'Fixed expectant pause before target prompt.' },
    { value: 'most_to_least', label: 'Most-to-Least (Errorless)', note: 'Higher initial support to prevent frustration.' },
    { value: 'naturalistic', label: 'Naturalistic Play', note: 'Embed target skill inside learner-led routine.' },
];

const TRIAL_OPTIONS = [5, 8, 10, 12, 15, 20];

const REINFORCEMENT_OPTIONS = [
    'Continuous (FR-1: immediate praise + 15s reinforcer)',
    'Fixed Ratio (FR-3: praise each trial, reward every 3rd)',
    'Variable Ratio (VR-4: intermittent high-value reward)',
    'Differential (DRA: bonus reward for independent responses)',
];

const ACCOMMODATION_OPTIONS = [
    'Quiet Acoustic Environment',
    'Visual 5-Step Countdown Timer',
    'High-Preference Tactile Props',
    'Reduced Visual Clutter',
    'First-Then Visual Board',
    'Flexible Seating Cushion',
    'Noise-Reducing Headphones',
];

export function SessionPlanPage() {
    const { childId } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { children } = useChildren();

    const child = children.find((c) => c.id === childId);
    const initialGoalId = searchParams.get('goalId');
    const [selectedGoalId, setSelectedGoalId] = useState(
        (initialGoalId && child?.goals.some((g) => g.id === initialGoalId) ? initialGoalId : child?.goals[0]?.id) || '',
    );
    const goal = child?.goals.find((g) => g.id === selectedGoalId) || child?.goals[0] || null;

    const paramMethodology = searchParams.get('methodology') as Methodology | null;
    const validMethodology: Methodology = paramMethodology && METHODOLOGY_OPTIONS.some((o) => o.value === paramMethodology)
        ? paramMethodology
        : 'auto';
    const paramTrials = Number(searchParams.get('trials'));
    const validTrials = TRIAL_OPTIONS.includes(paramTrials) ? paramTrials : 10;

    // Engine context for defaults
    const engine = getKramikEngine();
    const engineChildId = child ? getEngineChildId(child.id) : null;
    const engineGoalId = child && goal ? getEngineGoalId(child.id, goal.text) : null;

    const baselineTelemetry = useMemo(() => {
        if (!engineGoalId) return null;
        const result = engine.QuantumEngine.evaluateGoal(engineGoalId);
        return result && !result.error ? result : null;
    }, [engine, engineGoalId]);

    const habitChoices = useMemo(() => {
        const studentRecord = engineChildId
            ? engine.storage.db.students.find((s) => s.id === engineChildId)
            : null;
        const recordHabits = Array.isArray(studentRecord?.personalizedHabits)
            ? (studentRecord.personalizedHabits as string[])
            : [];
        const combined = [...recordHabits, ...(child?.strengths || [])].filter(Boolean);
        return Array.from(new Set(combined.length > 0 ? combined : ['Visual prompt preference', 'Predictable routine pacing']));
    }, [engine, engineChildId, child]);

    // Full generator controls
    const [methodology, setMethodology] = useState<Methodology>(validMethodology);
    const [targetTrials, setTargetTrials] = useState<number>(validTrials);
    const [waitTimeSeconds, setWaitTimeSeconds] = useState<number>(() => {
        const mean = baselineTelemetry?.latencyMetrics?.mean ?? 3;
        return Math.max(2, Math.min(8, Math.round(mean + 1)));
    });
    const [reinforcementRatio, setReinforcementRatio] = useState<string>(REINFORCEMENT_OPTIONS[0]);
    const [accommodations, setAccommodations] = useState<string[]>([
        'Quiet Acoustic Environment',
        'Visual 5-Step Countdown Timer',
        'High-Preference Tactile Props',
    ]);
    const [checkedHabits, setCheckedHabits] = useState<string[]>(() => habitChoices.slice(0, 2));
    const [teacherCommand, setTeacherCommand] = useState<string>('');

    // Output state
    const [blueprint, setBlueprint] = useState<GeneratedBlueprint | null>(null);
    const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
    const [error, setError] = useState<string | null>(null);
    const [simulation, setSimulation] = useState<{ trialsCount: number; independentRate: number; avgLatency: number } | null>(null);

    // Sync state cleanly whenever navigating to a different learner or preset query
    useEffect(() => {
        const nextGoalId = (initialGoalId && child?.goals.some((g) => g.id === initialGoalId)
            ? initialGoalId
            : child?.goals[0]?.id) || '';
        setSelectedGoalId(nextGoalId);
        setMethodology(validMethodology);
        setTargetTrials(validTrials);
        setBlueprint(null);
        setSimulation(null);
        setError(null);
        setCheckedSteps({});
    }, [childId, initialGoalId, validMethodology, validTrials, child]);

    // Update expectant pause default when switching goals
    useEffect(() => {
        if (!baselineTelemetry) return;
        const mean = baselineTelemetry.latencyMetrics?.mean ?? 3;
        setWaitTimeSeconds(Math.max(2, Math.min(8, Math.round(mean + 1))));
    }, [selectedGoalId, baselineTelemetry]);

    useEffect(() => {
        setCheckedHabits((prev) => {
            const validPrev = prev.filter((item) => habitChoices.includes(item));
            return validPrev.length > 0 ? validPrev : habitChoices.slice(0, 2);
        });
    }, [habitChoices]);

    const toggleItem = (list: string[], value: string, setter: (next: string[]) => void) => {
        setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
    };

    const handleGenerate = () => {
        if (!child || !goal) return;
        setError(null);
        setSimulation(null);
        try {
            if (!engineChildId || !engineGoalId) {
                throw new Error('This learner or goal is not yet synced with the KRAMIK session engine.');
            }
            const generated = engine.AIInterventionAssistant.generatePlan(engineChildId, engineGoalId, {
                methodology,
                targetTrials,
                waitTimeSeconds,
                reinforcementRatio,
                accommodations,
                checkedHabits,
                teacherCommand,
            });
            if (!generated) {
                throw new Error('The engine could not build a session blueprint for this goal.');
            }
            setBlueprint(generated as unknown as GeneratedBlueprint);
            setCheckedSteps({});
        } catch (generationError) {
            setError(generationError instanceof Error ? generationError.message : 'Unable to generate session blueprint.');
        }
    };

    const handleRunSimulation = () => {
        if (!engineChildId || !engineGoalId) return;
        setError(null);
        try {
            const result = engine.AIInterventionAssistant.simulateSession(engineChildId, engineGoalId, {
                methodology,
                targetTrials,
                waitTimeSeconds,
                reinforcementRatio,
                accommodations,
                checkedHabits,
                teacherCommand,
            });
            setSimulation({
                trialsCount: Number(result.trialsCount || 0),
                independentRate: Number(result.independentRate || 0),
                avgLatency: Number(result.avgLatency || 0),
            });
            if (blueprint && result.quantumPostEvaluation) {
                setBlueprint({
                    ...blueprint,
                    quantumInsights: result.quantumPostEvaluation as GeneratedBlueprint['quantumInsights'],
                });
            }
        } catch (simError) {
            setError(simError instanceof Error ? simError.message : 'Unable to run trial simulation.');
        }
    };

    if (!child) {
        return (
            <div className="py-16 text-center space-y-3">
                <h1 className="font-headline text-2xl font-bold text-[var(--ink)]">Learner not found</h1>
                <button type="button" onClick={() => navigate('/app/assistant')} className="action-primary">
                    Back to Session Generator
                </button>
            </div>
        );
    }

    if (!goal) {
        return (
            <div className="max-w-lg mx-auto my-12 rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-8 text-center space-y-4">
                <AlertCircle size={38} className="mx-auto text-amber-700" />
                <h1 className="font-headline text-xl font-bold text-[var(--ink)]">No active IEP goals</h1>
                <p className="text-sm text-[var(--muted)]">
                    Add at least one measurable goal for {child.name} before generating a session blueprint.
                </p>
                <button type="button" onClick={() => navigate(`/app/child/${child.id}`)} className="action-primary">
                    Open {child.name}’s IEP Profile
                </button>
            </div>
        );
    }

    const estimatedMinutes = Math.round(targetTrials * 1.3) + 8;

    const exportPlan = blueprint ? {
        strategy: blueprint.recommendedStrategy,
        quantum: blueprint.quantumInsights,
        activities: [
            { name: `Warm-up (${blueprint.sessionBlueprint.warmup.duration})`, description: `${blueprint.sessionBlueprint.warmup.activity}. Materials: ${blueprint.sessionBlueprint.warmup.materials.join(', ')}.` },
            { name: `Core Intervention (${blueprint.sessionBlueprint.coreIntervention.duration})`, description: blueprint.sessionBlueprint.coreIntervention.promptingSequence.join(' ') },
            { name: `Cool-down (${blueprint.sessionBlueprint.cooldown.duration})`, description: `${blueprint.sessionBlueprint.cooldown.activity}. ${blueprint.sessionBlueprint.cooldown.sensoryConsideration}` },
        ],
    } : null;

    const checklistItems = blueprint ? [
        { id: 'env', label: `Confirm setup: ${blueprint.accommodationsApplied.slice(0, 3).join(', ')}` },
        { id: 'habit', label: `Anchor warm-up with: ${blueprint.personalizedHabitsApplied[0] || 'learner routine'}` },
        { id: 'pause', label: `Hold ${blueprint.teacherConfig.waitTimeSeconds}s expectant pause before prompting` },
        { id: 'reinforce', label: `Reinforcement ready: ${blueprint.teacherConfig.reinforcementRatio}` },
        { id: 'directive', label: `Educator directive active: ${blueprint.teacherDirectives}` },
    ] : [];

    return (
        <div className="space-y-6 pb-28">
            {/* Top Bar */}
            <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--ink-hairline)] pb-5 no-print">
                <div className="flex items-start gap-3">
                    <button
                        type="button"
                        onClick={() => navigate('/app/assistant')}
                        aria-label="Back to Session Generator"
                        className="mt-1 w-9 h-9 rounded-full border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--ink)] flex items-center justify-center hover:bg-[var(--cream)] cursor-pointer shrink-0"
                    >
                        <ArrowLeft size={16} />
                    </button>
                    <div>
                        <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
                            {child.name} — Session Generator
                        </h1>
                        <p className="text-sm font-semibold text-[var(--muted)] mt-1 flex items-center gap-1.5">
                            <Target size={14} className="text-[var(--tomato-ink)] shrink-0" />
                            <span>{goal.text}</span>
                        </p>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold tabular-nums">
                    <span className="px-3 py-1.5 rounded-full border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--ink)]">
                        Independence: {baselineTelemetry?.currentIndependenceRate ?? 0}%
                    </span>
                    <span className="px-3 py-1.5 rounded-full border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--ink)]">
                        Mean Latency: {baselineTelemetry?.latencyMetrics?.mean ?? 3}s
                    </span>
                    <span className="px-3 py-1.5 rounded-full border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--ink)]">
                        {baselineTelemetry?.sessionsCount ?? 0} sessions logged
                    </span>
                </div>
            </header>

            {error && (
                <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 text-rose-900 px-4 py-3 text-sm font-semibold flex items-center gap-2">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            {/* Main Split Layout: Controls + Output */}
            <div className="grid xl:grid-cols-[400px_1fr] gap-6 items-start">
                {/* Left Control Panel */}
                <section aria-label="Session generator parameters" className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-5 space-y-5 no-print">
                    <div className="flex items-center justify-between border-b border-[var(--ink-hairline)] pb-3">
                        <h2 className="font-headline text-lg font-extrabold text-[var(--ink)] flex items-center gap-2">
                            <SlidersHorizontal size={17} /> Parameters
                        </h2>
                        <span className="text-xs font-bold text-[var(--muted)] inline-flex items-center gap-1 tabular-nums">
                            <Clock3 size={13} /> ~{estimatedMinutes} min total
                        </span>
                    </div>

                    {/* Goal Switcher */}
                    {child.goals.length > 1 && (
                        <label className="block">
                            <span className="block text-xs font-extrabold uppercase tracking-wider text-[var(--muted)] mb-1.5">Target Goal</span>
                            <select
                                value={goal.id}
                                onChange={(e) => setSelectedGoalId(e.target.value)}
                                className="w-full h-10 rounded-xl border border-[var(--ink-hairline)] bg-[var(--cream)] px-3 text-xs font-bold text-[var(--ink)]"
                            >
                                {child.goals.map((g) => (
                                    <option key={g.id} value={g.id}>{g.text}</option>
                                ))}
                            </select>
                        </label>
                    )}

                    {/* Methodology */}
                    <div>
                        <span className="block text-xs font-extrabold uppercase tracking-wider text-[var(--muted)] mb-2">Prompting Methodology</span>
                        <div className="space-y-1.5">
                            {METHODOLOGY_OPTIONS.map((opt) => {
                                const active = methodology === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => setMethodology(opt.value)}
                                        className={`w-full text-left rounded-xl border px-3 py-2.5 transition cursor-pointer ${
                                            active
                                                ? 'border-[var(--blue)] bg-[var(--blue)] text-[var(--cream)]'
                                                : 'border-[var(--ink-hairline)] bg-[var(--cream)]/50 text-[var(--ink)] hover:border-[var(--blue)]/50'
                                        }`}
                                    >
                                        <div className="text-xs font-bold">{opt.label}</div>
                                        <div className={`text-[11px] mt-0.5 ${active ? 'text-[var(--cream-muted)]' : 'text-[var(--muted)]'}`}>
                                            {opt.note}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Trials & Expectant Pause */}
                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">Target Trials</span>
                                <span className="text-xs font-bold text-[var(--ink)] tabular-nums">{targetTrials} trials (~{Math.round(targetTrials * 1.3)}m core)</span>
                            </div>
                            <div className="grid grid-cols-6 gap-1.5">
                                {TRIAL_OPTIONS.map((count) => (
                                    <button
                                        key={count}
                                        type="button"
                                        aria-pressed={targetTrials === count}
                                        onClick={() => setTargetTrials(count)}
                                        className={`h-9 rounded-lg border text-xs font-bold tabular-nums cursor-pointer transition ${
                                            targetTrials === count
                                                ? 'border-[var(--blue)] bg-[var(--blue)] text-[var(--cream)]'
                                                : 'border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--ink)] hover:bg-[var(--cream)]'
                                        }`}
                                    >
                                        {count}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label htmlFor="wait-time-slider" className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                                    Expectant Pause Window
                                </label>
                                <span className="text-xs font-bold text-[var(--ink)] tabular-nums">{waitTimeSeconds}s</span>
                            </div>
                            <input
                                id="wait-time-slider"
                                type="range"
                                min={2}
                                max={8}
                                step={1}
                                value={waitTimeSeconds}
                                onChange={(e) => setWaitTimeSeconds(Number(e.target.value))}
                                className="w-full accent-[var(--blue)]"
                            />
                            <div className="flex justify-between text-[10px] font-semibold text-[var(--muted)] mt-0.5">
                                <span>2s (Fast cue)</span>
                                <span>5s (Balanced)</span>
                                <span>8s (Extended wait)</span>
                            </div>
                        </div>
                    </div>

                    {/* Reinforcement Schedule */}
                    <label className="block">
                        <span className="block text-xs font-extrabold uppercase tracking-wider text-[var(--muted)] mb-1.5">Reinforcement Schedule</span>
                        <select
                            value={reinforcementRatio}
                            onChange={(e) => setReinforcementRatio(e.target.value)}
                            className="w-full h-10 rounded-xl border border-[var(--ink-hairline)] bg-[var(--cream)] px-3 text-xs font-bold text-[var(--ink)]"
                        >
                            {REINFORCEMENT_OPTIONS.map((option) => (
                                <option key={option} value={option}>{option}</option>
                            ))}
                        </select>
                    </label>

                    {/* Accommodations */}
                    <div>
                        <span className="block text-xs font-extrabold uppercase tracking-wider text-[var(--muted)] mb-2">
                            Environmental Accommodations ({accommodations.length})
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                            {ACCOMMODATION_OPTIONS.map((item) => {
                                const selected = accommodations.includes(item);
                                return (
                                    <button
                                        key={item}
                                        type="button"
                                        aria-pressed={selected}
                                        onClick={() => toggleItem(accommodations, item, setAccommodations)}
                                        className={`px-2.5 py-1.5 rounded-full border text-[11px] font-bold transition cursor-pointer ${
                                            selected
                                                ? 'border-[var(--blue)] bg-[var(--blue)]/10 text-[var(--blue)]'
                                                : 'border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--muted)] hover:text-[var(--ink)]'
                                        }`}
                                    >
                                        {item}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Habits / Strengths Anchors */}
                    <div>
                        <span className="block text-xs font-extrabold uppercase tracking-wider text-[var(--muted)] mb-2">
                            Learner Strengths & Habits
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                            {habitChoices.map((habit) => {
                                const selected = checkedHabits.includes(habit);
                                return (
                                    <button
                                        key={habit}
                                        type="button"
                                        aria-pressed={selected}
                                        onClick={() => toggleItem(checkedHabits, habit, setCheckedHabits)}
                                        className={`px-2.5 py-1.5 rounded-full border text-[11px] font-bold transition cursor-pointer ${
                                            selected
                                                ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                                                : 'border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--muted)] hover:text-[var(--ink)]'
                                        }`}
                                    >
                                        {habit}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Educator Directive */}
                    <label className="block">
                        <span className="block text-xs font-extrabold uppercase tracking-wider text-[var(--muted)] mb-1.5">
                            Custom Educator Directive (Optional)
                        </span>
                        <textarea
                            rows={2}
                            value={teacherCommand}
                            onChange={(e) => setTeacherCommand(e.target.value)}
                            placeholder="e.g. Fade verbal echo on trial 6; offer visual break card if latency exceeds 6s."
                            className="w-full rounded-xl border border-[var(--ink-hairline)] bg-[var(--cream)] p-3 text-xs font-semibold text-[var(--ink)] resize-none"
                        />
                    </label>

                    <button
                        type="button"
                        onClick={handleGenerate}
                        className="kramik-sheen-btn w-full h-12 rounded-xl bg-[var(--blue)] text-[var(--cream)] font-extrabold text-sm hover:bg-[var(--blue-ink)] active:scale-[0.99] transition inline-flex items-center justify-center gap-2 cursor-pointer shadow-[var(--shadow-soft)]"
                    >
                        <ClipboardList size={18} />
                        <span>{blueprint ? 'Regenerate Session Blueprint' : 'Generate Session Blueprint'}</span>
                    </button>
                </section>

                {/* Right Blueprint Output */}
                <section aria-label="Generated session blueprint" className="space-y-5">
                    <AnimatePresence mode="wait">
                    {!blueprint ? (
                        <motion.div
                            key="blueprint-empty"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                            className="kramik-subtle-grid rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-white)]/85 p-10 text-center space-y-3"
                        >
                            <ClipboardList size={38} className="mx-auto text-[var(--blue)] opacity-75" />
                            <h2 className="font-headline text-2xl font-extrabold text-[var(--ink)]">
                                Ready to build {child.name}’s session
                            </h2>
                            <p className="text-sm text-[var(--muted)] max-w-md mx-auto">
                                Adjust the methodology, trial count, pause window, reinforcement schedule, accommodations, and directives on the left, then click <strong>Generate Session Blueprint</strong>.
                            </p>
                            <button
                                type="button"
                                onClick={handleGenerate}
                                className="action-primary kramik-sheen-btn mt-2"
                            >
                                <ClipboardList size={16} /> <span>Generate with current settings</span>
                            </button>
                        </motion.div>
                    ) : (
                        <motion.div
                            key={`${blueprint.recommendedStrategy}-${blueprint.teacherConfig.targetTrials}-${blueprint.teacherConfig.waitTimeSeconds}`}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                            className="space-y-5"
                        >
                            {/* Blueprint Header */}
                            <div className="kramik-command-surface rounded-2xl border border-[var(--ink-hairline)] text-[var(--cream)] p-6 shadow-[var(--shadow-soft)]">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                                        <span className="px-2.5 py-1 rounded-full bg-white/15">{blueprint.domain || 'Intervention'}</span>
                                        <span className="px-2.5 py-1 rounded-full bg-white/15">{blueprint.teacherConfig.targetTrials} trials</span>
                                        <span className="px-2.5 py-1 rounded-full bg-white/15">{blueprint.teacherConfig.waitTimeSeconds}s pause</span>
                                        <span className="px-2.5 py-1 rounded-full bg-[var(--sunflower)] text-[var(--ink)]">
                                            {blueprint.quantumInsights.trajectory || 'BASELINE'}
                                        </span>
                                    </div>
                                    <span className="text-xs font-bold text-[var(--cream-muted)]">
                                        Tier: {blueprint.quantumInsights.currentPromptTier || 'Model'}
                                    </span>
                                </div>
                                <h2 className="font-headline text-2xl sm:text-3xl font-extrabold mt-3 text-[var(--cream)]">
                                    {blueprint.recommendedStrategy}
                                </h2>
                                <p className="text-sm text-[var(--cream-muted)] mt-2 max-w-2xl">
                                    Target skill: <strong className="text-[var(--cream)]">{blueprint.targetSkill}</strong>
                                </p>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-white/15 text-xs tabular-nums">
                                    <div>
                                        <span className="block text-[var(--cream-muted)]">Independence</span>
                                        <strong className="text-lg text-[var(--cream)]">{blueprint.quantumInsights.currentIndependenceRate ?? 0}%</strong>
                                    </div>
                                    <div>
                                        <span className="block text-[var(--cream-muted)]">Quality score</span>
                                        <strong className="text-lg text-[var(--cream)]">{blueprint.quantumInsights.sessionQualityScore ?? 0}/100</strong>
                                    </div>
                                    <div>
                                        <span className="block text-[var(--cream-muted)]">Fading velocity</span>
                                        <strong className="text-lg text-[var(--cream)]">
                                            {(blueprint.quantumInsights.fadingVelocityPct ?? 0) > 0 ? '+' : ''}{blueprint.quantumInsights.fadingVelocityPct ?? 0}%
                                        </strong>
                                    </div>
                                    <div>
                                        <span className="block text-[var(--cream-muted)]">Confidence</span>
                                        <strong className="text-lg text-[var(--cream)]">{blueprint.quantumInsights.confidenceBand || 'LOW'}</strong>
                                    </div>
                                </div>

                                {/* Animated 3-phase time proportion bar */}
                                {(() => {
                                    const wMin = parseInt(blueprint.sessionBlueprint.warmup.duration, 10) || 3;
                                    const cMin = parseInt(blueprint.sessionBlueprint.coreIntervention.duration, 10) || 13;
                                    const dMin = parseInt(blueprint.sessionBlueprint.cooldown.duration, 10) || 5;
                                    const total = Math.max(1, wMin + cMin + dMin);
                                    return (
                                        <div className="mt-4 space-y-1.5">
                                            <div className="kramik-phase-bar" aria-label="Session phase duration split">
                                                <motion.span
                                                    initial={{ scaleX: 0 }}
                                                    animate={{ scaleX: 1 }}
                                                    transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                                                    style={{ width: `${(wMin / total) * 100}%`, transformOrigin: 'left' }}
                                                    className="bg-[var(--teal)] h-full rounded-l-full"
                                                />
                                                <motion.span
                                                    initial={{ scaleX: 0 }}
                                                    animate={{ scaleX: 1 }}
                                                    transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                                                    style={{ width: `${(cMin / total) * 100}%`, transformOrigin: 'left' }}
                                                    className="bg-[var(--sunflower)] h-full"
                                                />
                                                <motion.span
                                                    initial={{ scaleX: 0 }}
                                                    animate={{ scaleX: 1 }}
                                                    transition={{ duration: 0.45, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                                                    style={{ width: `${(dMin / total) * 100}%`, transformOrigin: 'left' }}
                                                    className="bg-emerald-300 h-full rounded-r-full"
                                                />
                                            </div>
                                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-bold text-[var(--cream-muted)] tabular-nums">
                                                <span>Warm-up {wMin}m</span>
                                                <span className="text-[var(--sunflower)]">Core {cMin}m</span>
                                                <span>Cool-down {dMin}m</span>
                                            </div>
                                        </div>
                                    );
                                })()}
                            </div>

                            {simulation && (
                                <div className="rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-950 px-4 py-3 text-xs font-bold flex flex-wrap items-center gap-x-5 gap-y-1">
                                    <span className="uppercase tracking-wider text-emerald-800">Simulated trial run saved</span>
                                    <span>{simulation.trialsCount} trials</span>
                                    <span>{simulation.independentRate}% independent</span>
                                    <span>{simulation.avgLatency}s average latency</span>
                                </div>
                            )}

                            {/* 3-Phase Structured Blueprint */}
                            <div className="space-y-4">
                                {/* Phase 1: Warm-up */}
                                <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-5">
                                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                        <h3 className="font-headline text-lg font-extrabold text-[var(--ink)]">
                                            Phase 1 · Warm-Up & Orientation
                                        </h3>
                                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--cream)] text-[var(--ink)] tabular-nums">
                                            {blueprint.sessionBlueprint.warmup.duration}
                                        </span>
                                    </div>
                                    <p className="text-sm font-semibold text-[var(--ink)]">{blueprint.sessionBlueprint.warmup.activity}</p>
                                    <p className="text-xs text-[var(--muted)] mt-1">
                                        Approach: <strong>{blueprint.sessionBlueprint.warmup.promptApproach}</strong>
                                    </p>
                                    <div className="flex flex-wrap gap-1.5 mt-3">
                                        {blueprint.sessionBlueprint.warmup.materials.map((mat) => (
                                            <span key={mat} className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--cream)] border border-[var(--ink-hairline)] text-[var(--ink)]">
                                                {mat}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* Phase 2: Core Intervention */}
                                <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-5">
                                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                        <h3 className="font-headline text-lg font-extrabold text-[var(--ink)]">
                                            Phase 2 · Core Intervention Protocol
                                        </h3>
                                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--blue)] text-[var(--cream)] tabular-nums">
                                            {blueprint.sessionBlueprint.coreIntervention.duration} · {blueprint.sessionBlueprint.coreIntervention.trialsTarget} trials
                                        </span>
                                    </div>
                                    <p className="text-sm font-semibold text-[var(--ink)] mb-4">
                                        {blueprint.sessionBlueprint.coreIntervention.activity}
                                    </p>
                                    <ol className="space-y-2.5">
                                        {blueprint.sessionBlueprint.coreIntervention.promptingSequence.map((step, index) => (
                                            <li key={index} className="flex items-start gap-3 text-sm text-[var(--ink)] leading-relaxed bg-[var(--cream)]/55 rounded-xl p-3 border border-[var(--ink-hairline)]">
                                                <span className="w-6 h-6 rounded-full bg-[var(--blue)] text-[var(--cream)] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                                                    {index + 1}
                                                </span>
                                                <span>{step.replace(/^\d+\.\s*/, '')}</span>
                                            </li>
                                        ))}
                                    </ol>
                                </div>

                                {/* Phase 3: Cool-down */}
                                <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-5">
                                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                        <h3 className="font-headline text-lg font-extrabold text-[var(--ink)]">
                                            Phase 3 · Cool-Down & Generalization Buffer
                                        </h3>
                                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--cream)] text-[var(--ink)] tabular-nums">
                                            {blueprint.sessionBlueprint.cooldown.duration}
                                        </span>
                                    </div>
                                    <p className="text-sm font-semibold text-[var(--ink)]">{blueprint.sessionBlueprint.cooldown.activity}</p>
                                    <p className="text-xs text-[var(--muted)] mt-1.5 leading-relaxed">
                                        {blueprint.sessionBlueprint.cooldown.sensoryConsideration}
                                    </p>
                                </div>
                            </div>

                            {/* Explainable Rationale + Interactive Checklist */}
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-5">
                                    <h3 className="font-headline text-base font-extrabold text-[var(--ink)] mb-3">
                                        Why this blueprint was configured this way
                                    </h3>
                                    <ul className="space-y-2 text-xs text-[var(--muted)] leading-relaxed">
                                        {blueprint.explainableAdaptations.map((line, i) => (
                                            <li key={i} className="flex items-start gap-2">
                                                <CheckCircle2 size={14} className="text-[var(--teal-ink)] shrink-0 mt-0.5" />
                                                <span>{line}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-5 print-break-inside-avoid">
                                    <h3 className="font-headline text-base font-extrabold text-[var(--ink)] mb-3">
                                        Pre-session readiness checklist
                                    </h3>
                                    <ul className="space-y-2.5">
                                        {checklistItems.map((item) => {
                                            const checked = Boolean(checkedSteps[item.id]);
                                            return (
                                                <li key={item.id}>
                                                    <label className="flex items-start gap-2.5 text-xs font-semibold text-[var(--ink)] cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            onChange={() => setCheckedSteps((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                                                            className="mt-0.5 accent-[var(--blue)]"
                                                        />
                                                        <span className={checked ? 'line-through text-[var(--muted)]' : ''}>{item.label}</span>
                                                    </label>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            </div>

                            {exportPlan && (
                                <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-4 flex flex-wrap items-center justify-between gap-3 no-print">
                                    <span className="text-xs font-bold text-[var(--muted)]">Export or print this session blueprint</span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => window.print()}
                                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[var(--ink-hairline)] bg-[var(--cream)] text-xs font-bold text-[var(--ink)] cursor-pointer"
                                        >
                                            <Printer size={14} /> Print
                                        </button>
                                        <ExportButtons plan={exportPlan} />
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}
                    </AnimatePresence>
                </section>
            </div>

            {/* Sticky Handoff Bar */}
            {blueprint && (
                <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--ink-hairline)] bg-[var(--surface-white)]/95 backdrop-blur px-4 py-3 no-print">
                    <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-end gap-2.5">
                        <button
                            type="button"
                            onClick={handleRunSimulation}
                            className="h-10 px-4 rounded-xl border border-[var(--ink-hairline)] bg-[var(--cream)] text-xs font-bold text-[var(--ink)] hover:bg-[var(--beech)] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                            <Play size={14} /> Simulate trial run
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate(`/app/log/${child.id}`)}
                            className="h-10 px-4 rounded-xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-xs font-bold text-[var(--ink)] hover:bg-[var(--cream)] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                            <NotebookPen size={14} /> Log observation
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate(`/app/studio?childId=${child.id}&goalId=${goal.id}`)}
                            className="h-10 px-5 rounded-xl bg-[var(--blue)] text-[var(--cream)] text-xs font-extrabold hover:bg-[var(--blue-ink)] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                            <CalendarDays size={15} /> Launch in Live Studio
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
