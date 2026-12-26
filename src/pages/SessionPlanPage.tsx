import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
    AlertCircle,
    ArrowDown,
    ArrowLeft,
    ArrowUp,
    BookmarkCheck,
    CalendarDays,
    Check,
    CheckCircle2,
    ClipboardCopy,
    ClipboardList,
    Clock3,
    Layers,
    NotebookPen,
    Pause,
    Pencil,
    Play,
    Plus,
    Printer,
    RotateCcw,
    Save,
    SlidersHorizontal,
    Target,
    Timer,
    Trash2,
    X,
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

interface SavedDraft {
    id: string;
    childId: string;
    goalId: string;
    label: string;
    savedAt: string;
    methodology: Methodology;
    targetTrials: number;
    waitTimeSeconds: number;
    reinforcementRatio: string;
    accommodations: string[];
    checkedHabits: string[];
    teacherCommand: string;
    warmupActivity: string;
    warmupMinutes: number;
    coreMinutes: number;
    cooldownMinutes: number;
    materials: string[];
    coreSteps: string[];
    cooldownNote: string;
}

const DRAFTS_KEY = 'kramik-session-drafts';

const METHODOLOGY_OPTIONS: Array<{ value: Methodology; label: string; short: string; note: string }> = [
    { value: 'auto', label: 'Auto (Engine-matched)', short: 'Auto', note: 'Selects protocol from current trajectory and mastery state.' },
    { value: 'least_to_most', label: 'Least-to-Most', short: 'LTM', note: 'Start independent, add minimal cue only after pause.' },
    { value: 'constant_delay', label: 'Constant Time Delay', short: 'CTD', note: 'Fixed expectant pause before target prompt.' },
    { value: 'most_to_least', label: 'Most-to-Least (Errorless)', short: 'MTL', note: 'Higher initial support to prevent frustration.' },
    { value: 'naturalistic', label: 'Naturalistic Play', short: 'NET', note: 'Embed target skill inside learner-led routine.' },
];

const QUICK_SCENARIOS: Array<{
    id: string;
    label: string;
    detail: string;
    methodology: Methodology;
    trials: number;
    reinforcementIdx: number;
    extraAccommodations?: string[];
}> = [
    { id: 'acquisition', label: 'Standard Acquisition', detail: 'Auto · 10 trials · FR-1', methodology: 'auto', trials: 10, reinforcementIdx: 0 },
    { id: 'errorless', label: 'Errorless Start', detail: 'MTL · 12 trials · FR-1', methodology: 'most_to_least', trials: 12, reinforcementIdx: 0 },
    { id: 'fade', label: 'Prompt Fading Push', detail: 'LTM · 10 trials · VR-4', methodology: 'least_to_most', trials: 10, reinforcementIdx: 2 },
    { id: 'recovery', label: 'Low-Energy Recovery', detail: 'MTL · 6 trials · Calm', methodology: 'most_to_least', trials: 6, reinforcementIdx: 0, extraAccommodations: ['Quiet Acoustic Environment', 'Noise-Reducing Headphones'] },
    { id: 'generalize', label: 'Generalization Check', detail: 'Play · 15 trials · DRA', methodology: 'naturalistic', trials: 15, reinforcementIdx: 3 },
];

const TRIAL_OPTIONS = [5, 6, 8, 10, 12, 15, 20];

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

const PROMPT_LADDER = ['Independent', 'Verbal Cue', 'Gestural Cue', 'Model', 'Partial Physical', 'Full Physical'];

function loadDrafts(): SavedDraft[] {
    try {
        const raw = localStorage.getItem(DRAFTS_KEY);
        return raw ? (JSON.parse(raw) as SavedDraft[]) : [];
    } catch {
        return [];
    }
}

function persistDrafts(drafts: SavedDraft[]) {
    try {
        localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
    } catch {
        // Storage unavailable or full
    }
}

function stripStepNumber(step: string) {
    return step.replace(/^\d+\.\s*/, '').trim();
}

export function SessionPlanPage() {
    const { childId } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { children } = useChildren();

    const child = children.find((c) => c.id === childId);
    const initialGoalId = searchParams.get('goalId');
    const paramMethodology = searchParams.get('methodology') as Methodology | null;
    const validMethodology: Methodology = paramMethodology && METHODOLOGY_OPTIONS.some((o) => o.value === paramMethodology)
        ? paramMethodology
        : 'auto';
    const paramTrials = Number(searchParams.get('trials'));
    const validTrials = TRIAL_OPTIONS.includes(paramTrials) ? paramTrials : 10;

    const [selectedGoalId, setSelectedGoalId] = useState(
        (initialGoalId && child?.goals.some((g) => g.id === initialGoalId) ? initialGoalId : child?.goals[0]?.id) || '',
    );
    const goal = child?.goals.find((g) => g.id === selectedGoalId) || child?.goals[0] || null;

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

    // Generator controls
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
    const [activeScenarioId, setActiveScenarioId] = useState<string>('acquisition');

    // Editable blueprint layers (layered on top of live engine output!)
    const [hasCustomEdits, setHasCustomEdits] = useState(false);
    const [warmupActivity, setWarmupActivity] = useState('');
    const [warmupMinutes, setWarmupMinutes] = useState(3);
    const [coreMinutes, setCoreMinutes] = useState(13);
    const [cooldownMinutes, setCooldownMinutes] = useState(5);
    const [materials, setMaterials] = useState<string[]>([]);
    const [newMaterial, setNewMaterial] = useState('');
    const [coreSteps, setCoreSteps] = useState<string[]>([]);
    const [newStep, setNewStep] = useState('');
    const [editingStepIdx, setEditingStepIdx] = useState<number | null>(null);
    const [editingStepValue, setEditingStepValue] = useState('');
    const [cooldownNote, setCooldownNote] = useState('');

    // UI states
    const [rightTab, setRightTab] = useState<'blueprint' | 'rationale' | 'drafts'>('blueprint');
    const [checkedChecklist, setCheckedChecklist] = useState<Record<string, boolean>>({});
    const [simulation, setSimulation] = useState<{ trialsCount: number; independentRate: number; avgLatency: number } | null>(null);
    const [simTick, setSimTick] = useState(0);
    const [copied, setCopied] = useState(false);
    const [savedToast, setSavedToast] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [drafts, setDrafts] = useState<SavedDraft[]>(() => loadDrafts());
    const [draftName, setDraftName] = useState('');

    // Live Expectant-Pause countdown timer
    const [timerRemaining, setTimerRemaining] = useState(waitTimeSeconds);
    const [timerRunning, setTimerRunning] = useState(false);
    const timerIntervalRef = useRef<number | null>(null);

    useEffect(() => {
        setTimerRunning(false);
        setTimerRemaining(waitTimeSeconds);
    }, [waitTimeSeconds]);

    useEffect(() => {
        if (!timerRunning) {
            if (timerIntervalRef.current !== null) {
                window.clearInterval(timerIntervalRef.current);
                timerIntervalRef.current = null;
            }
            return;
        }
        timerIntervalRef.current = window.setInterval(() => {
            setTimerRemaining((prev) => {
                if (prev <= 1) {
                    setTimerRunning(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => {
            if (timerIntervalRef.current !== null) {
                window.clearInterval(timerIntervalRef.current);
                timerIntervalRef.current = null;
            }
        };
    }, [timerRunning]);

    // Sync route params cleanly when navigating between learners/presets
    useEffect(() => {
        const nextGoalId = (initialGoalId && child?.goals.some((g) => g.id === initialGoalId)
            ? initialGoalId
            : child?.goals[0]?.id) || '';
        setSelectedGoalId(nextGoalId);
        setMethodology(validMethodology);
        setTargetTrials(validTrials);
        setHasCustomEdits(false);
        setSimulation(null);
        setError(null);
        setCheckedChecklist({});
    }, [childId, initialGoalId, validMethodology, validTrials, child]);

    useEffect(() => {
        setCheckedHabits((prev) => {
            const validPrev = prev.filter((item) => habitChoices.includes(item));
            return validPrev.length > 0 ? validPrev : habitChoices.slice(0, 2);
        });
    }, [habitChoices]);

    // Live reactive engine blueprint computation!
    const engineBlueprint = useMemo<GeneratedBlueprint | null>(() => {
        if (!engineChildId || !engineGoalId) return null;
        try {
            const generated = engine.AIInterventionAssistant.generatePlan(engineChildId, engineGoalId, {
                methodology,
                targetTrials,
                waitTimeSeconds,
                reinforcementRatio,
                accommodations,
                checkedHabits,
                teacherCommand,
            });
            return generated ? (generated as unknown as GeneratedBlueprint) : null;
        } catch {
            return null;
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        engine,
        engineChildId,
        engineGoalId,
        methodology,
        targetTrials,
        waitTimeSeconds,
        reinforcementRatio,
        accommodations,
        checkedHabits,
        teacherCommand,
        simTick,
    ]);

    // Hydrate editable fields from engine whenever not custom-edited
    useEffect(() => {
        if (!engineBlueprint || hasCustomEdits) return;
        setWarmupActivity(engineBlueprint.sessionBlueprint.warmup.activity);
        setWarmupMinutes(parseInt(engineBlueprint.sessionBlueprint.warmup.duration, 10) || 3);
        setCoreMinutes(parseInt(engineBlueprint.sessionBlueprint.coreIntervention.duration, 10) || Math.round(targetTrials * 1.3));
        setCooldownMinutes(parseInt(engineBlueprint.sessionBlueprint.cooldown.duration, 10) || 5);
        setMaterials(engineBlueprint.sessionBlueprint.warmup.materials);
        setCoreSteps(engineBlueprint.sessionBlueprint.coreIntervention.promptingSequence.map(stripStepNumber));
        setCooldownNote(engineBlueprint.sessionBlueprint.cooldown.sensoryConsideration);
    }, [engineBlueprint, hasCustomEdits, targetTrials]);

    const applyScenario = (scenario: typeof QUICK_SCENARIOS[number]) => {
        setActiveScenarioId(scenario.id);
        setMethodology(scenario.methodology);
        setTargetTrials(scenario.trials);
        setReinforcementRatio(REINFORCEMENT_OPTIONS[scenario.reinforcementIdx] || REINFORCEMENT_OPTIONS[0]);
        if (scenario.extraAccommodations) {
            setAccommodations((prev) => Array.from(new Set([...prev, ...scenario.extraAccommodations!])));
        }
        setHasCustomEdits(false);
        setSimulation(null);
    };

    const toggleItem = (list: string[], value: string, setter: (next: string[]) => void) => {
        setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
        setHasCustomEdits(false);
    };

    const handleResetToEngine = () => {
        setHasCustomEdits(false);
        setEditingStepIdx(null);
        setSavedToast('Synced back to engine baseline');
        window.setTimeout(() => setSavedToast(null), 2200);
    };

    const moveStep = (index: number, delta: -1 | 1) => {
        const nextIdx = index + delta;
        if (nextIdx < 0 || nextIdx >= coreSteps.length) return;
        setCoreSteps((prev) => {
            const copy = [...prev];
            [copy[index], copy[nextIdx]] = [copy[nextIdx], copy[index]];
            return copy;
        });
        setHasCustomEdits(true);
    };

    const removeStep = (index: number) => {
        setCoreSteps((prev) => prev.filter((_, i) => i !== index));
        setHasCustomEdits(true);
        if (editingStepIdx === index) setEditingStepIdx(null);
    };

    const addCustomStep = () => {
        const text = newStep.trim();
        if (!text) return;
        setCoreSteps((prev) => [...prev, text]);
        setNewStep('');
        setHasCustomEdits(true);
    };

    const commitStepEdit = () => {
        if (editingStepIdx === null) return;
        const text = editingStepValue.trim();
        if (text) {
            setCoreSteps((prev) => prev.map((s, i) => (i === editingStepIdx ? text : s)));
            setHasCustomEdits(true);
        }
        setEditingStepIdx(null);
        setEditingStepValue('');
    };

    const addMaterial = () => {
        const text = newMaterial.trim();
        if (!text || materials.includes(text)) return;
        setMaterials((prev) => [...prev, text]);
        setNewMaterial('');
        setHasCustomEdits(true);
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
            setSimTick((t) => t + 1);
        } catch (simError) {
            setError(simError instanceof Error ? simError.message : 'Unable to run trial simulation.');
        }
    };

    const handleSaveDraft = () => {
        if (!child || !goal) return;
        const label = draftName.trim() || `${METHODOLOGY_OPTIONS.find((m) => m.value === methodology)?.short || 'Plan'} · ${targetTrials}t · ${new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}`;
        const draft: SavedDraft = {
            id: `draft_${Date.now()}`,
            childId: child.id,
            goalId: goal.id,
            label,
            savedAt: new Date().toISOString(),
            methodology,
            targetTrials,
            waitTimeSeconds,
            reinforcementRatio,
            accommodations,
            checkedHabits,
            teacherCommand,
            warmupActivity,
            warmupMinutes,
            coreMinutes,
            cooldownMinutes,
            materials,
            coreSteps,
            cooldownNote,
        };
        const updated = [draft, ...drafts].slice(0, 25);
        setDrafts(updated);
        persistDrafts(updated);
        setDraftName('');
        setSavedToast(`Saved draft “${label}”`);
        window.setTimeout(() => setSavedToast(null), 2600);
    };

    const handleLoadDraft = (draft: SavedDraft) => {
        setSelectedGoalId(draft.goalId);
        setMethodology(draft.methodology);
        setTargetTrials(draft.targetTrials);
        setWaitTimeSeconds(draft.waitTimeSeconds);
        setReinforcementRatio(draft.reinforcementRatio);
        setAccommodations(draft.accommodations);
        setCheckedHabits(draft.checkedHabits);
        setTeacherCommand(draft.teacherCommand);
        setWarmupActivity(draft.warmupActivity);
        setWarmupMinutes(draft.warmupMinutes);
        setCoreMinutes(draft.coreMinutes);
        setCooldownMinutes(draft.cooldownMinutes);
        setMaterials(draft.materials);
        setCoreSteps(draft.coreSteps);
        setCooldownNote(draft.cooldownNote);
        setHasCustomEdits(true);
        setRightTab('blueprint');
        setSavedToast(`Loaded “${draft.label}”`);
        window.setTimeout(() => setSavedToast(null), 2400);
    };

    const handleDeleteDraft = (id: string) => {
        const updated = drafts.filter((d) => d.id !== id);
        setDrafts(updated);
        persistDrafts(updated);
    };

    const handleCopyBrief = async () => {
        if (!child || !goal || !engineBlueprint) return;
        const lines = [
            `KRAMIK SESSION BRIEF — ${child.name}`,
            `Goal: ${goal.text}`,
            `Strategy: ${engineBlueprint.recommendedStrategy}`,
            `Duration: ${warmupMinutes + coreMinutes + cooldownMinutes} mins (${warmupMinutes}m warm-up / ${coreMinutes}m core / ${cooldownMinutes}m cool-down)`,
            `Target: ${targetTrials} trials · ${waitTimeSeconds}s pause · ${reinforcementRatio}`,
            '',
            `MATERIALS: ${materials.join(', ')}`,
            '',
            'PROMPTING SEQUENCE:',
            ...coreSteps.map((s, i) => `${i + 1}. ${s}`),
            '',
            `COOL-DOWN: ${cooldownNote}`,
            teacherCommand ? `EDUCATOR DIRECTIVE: ${teacherCommand}` : '',
        ].filter(Boolean);
        try {
            await navigator.clipboard.writeText(lines.join('\n'));
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setError('Clipboard access is blocked in this browser. Use Export PDF or Print instead.');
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
                    Add at least one measurable goal for {child.name} before building a session plan.
                </p>
                <button type="button" onClick={() => navigate(`/app/child/${child.id}`)} className="action-primary">
                    Open {child.name}’s IEP Profile
                </button>
            </div>
        );
    }

    const totalMinutes = Math.max(1, warmupMinutes + coreMinutes + cooldownMinutes);
    const childDrafts = drafts.filter((d) => d.childId === child.id);
    const currentTier = (engineBlueprint?.quantumInsights.currentPromptTier as string | undefined) || 'Model';

    const exportPlan = engineBlueprint ? {
        strategy: engineBlueprint.recommendedStrategy,
        quantum: engineBlueprint.quantumInsights,
        activities: [
            { name: `Warm-up (${warmupMinutes} mins)`, description: `${warmupActivity}. Materials: ${materials.join(', ')}.` },
            { name: `Core Intervention (${coreMinutes} mins · ${targetTrials} trials)`, description: coreSteps.map((s, i) => `${i + 1}. ${s}`).join(' ') },
            { name: `Cool-down (${cooldownMinutes} mins)`, description: cooldownNote },
        ],
    } : null;

    const checklistItems = [
        { id: 'env', label: `Environment ready: ${accommodations.slice(0, 3).join(', ') || 'Standard setup'}` },
        { id: 'mats', label: `Materials staged (${materials.length} items)` },
        { id: 'pause', label: `Hold ${waitTimeSeconds}s expectant pause before prompting` },
        { id: 'reinforce', label: `Reinforcement loaded: ${reinforcementRatio.split(':')[0]}` },
        { id: 'directive', label: teacherCommand.trim() ? `Directive active: ${teacherCommand.trim()}` : 'Baseline least-intrusive error correction active' },
    ];

    return (
        <div className="space-y-5 pb-28">
            {/* Compact Pro Studio Header */}
            <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--ink-hairline)] pb-4 no-print">
                <div className="flex items-start gap-3">
                    <button
                        type="button"
                        onClick={() => navigate('/app/assistant')}
                        aria-label="Back to Session Generator Hub"
                        className="mt-1 w-9 h-9 rounded-full border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--ink)] flex items-center justify-center hover:bg-[var(--cream)] cursor-pointer shrink-0"
                    >
                        <ArrowLeft size={16} />
                    </button>
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
                                {child.name} — Session Maker
                            </h1>
                            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1.5 ${
                                hasCustomEdits
                                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${hasCustomEdits ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                                {hasCustomEdits ? 'Custom edits active' : 'Live engine sync'}
                            </span>
                        </div>
                        <p className="text-sm font-semibold text-[var(--muted)] mt-1 flex items-center gap-1.5">
                            <Target size={14} className="text-[var(--tomato-ink)] shrink-0" />
                            <span>{goal.text}</span>
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-bold tabular-nums">
                    <span className="px-3 py-1.5 rounded-full border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--ink)]">
                        {baselineTelemetry?.currentIndependenceRate ?? 0}% independent
                    </span>
                    <span className="px-3 py-1.5 rounded-full border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--ink)]">
                        {baselineTelemetry?.latencyMetrics?.mean ?? 3}s avg latency
                    </span>
                    <span className="px-3 py-1.5 rounded-full border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--ink)]">
                        {totalMinutes} min total
                    </span>
                    <button
                        type="button"
                        onClick={handleCopyBrief}
                        className="h-8 px-3 rounded-full border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--ink)] hover:bg-[var(--cream)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                        {copied ? <><Check size={13} className="text-emerald-700" /> Copied</> : <><ClipboardCopy size={13} /> Copy brief</>}
                    </button>
                </div>
            </header>

            {/* Quick Scenario Templates */}
            <section aria-label="Quick clinical scenarios" className="no-print">
                <div className="flex gap-2 overflow-x-auto pb-1">
                    {QUICK_SCENARIOS.map((sc) => {
                        const active = activeScenarioId === sc.id;
                        return (
                            <button
                                key={sc.id}
                                type="button"
                                onClick={() => applyScenario(sc)}
                                className={`px-3.5 py-2 rounded-xl border text-left shrink-0 transition cursor-pointer ${
                                    active
                                        ? 'border-[var(--blue)] bg-[var(--blue)] text-[var(--cream)] shadow-sm'
                                        : 'border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--ink)] hover:border-[var(--blue)]/50'
                                }`}
                            >
                                <div className="text-xs font-extrabold whitespace-nowrap">{sc.label}</div>
                                <div className={`text-[10px] font-semibold mt-0.5 whitespace-nowrap ${active ? 'text-[var(--cream-muted)]' : 'text-[var(--muted)]'}`}>
                                    {sc.detail}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </section>

            <AnimatePresence>
                {savedToast && (
                    <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 px-4 py-2.5 text-xs font-bold flex items-center gap-2 no-print"
                    >
                        <BookmarkCheck size={15} /> {savedToast}
                    </motion.div>
                )}
            </AnimatePresence>

            {error && (
                <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 text-rose-900 px-4 py-3 text-sm font-semibold flex items-center gap-2">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            {/* Main Pro Studio Split: Sticky Config Rail + Live Editable Blueprint */}
            <div className="grid xl:grid-cols-[360px_1fr] gap-6 items-start">
                {/* Left Config Column */}
                <aside aria-label="Session maker controls" className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-5 space-y-5 xl:sticky xl:top-20 no-print">
                    <div className="flex items-center justify-between border-b border-[var(--ink-hairline)] pb-3">
                        <h2 className="font-headline text-base font-extrabold text-[var(--ink)] flex items-center gap-2">
                            <SlidersHorizontal size={16} /> Controls
                        </h2>
                        {hasCustomEdits && (
                            <button
                                type="button"
                                onClick={handleResetToEngine}
                                className="text-[11px] font-bold text-[var(--tomato-ink)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                            >
                                <RotateCcw size={12} /> Reset edits
                            </button>
                        )}
                    </div>

                    {child.goals.length > 1 && (
                        <label className="block">
                            <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)] mb-1.5">Target Goal</span>
                            <select
                                value={goal.id}
                                onChange={(e) => { setSelectedGoalId(e.target.value); setHasCustomEdits(false); }}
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
                        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)] mb-2">Prompting Methodology</span>
                        <div className="space-y-1.5">
                            {METHODOLOGY_OPTIONS.map((opt) => {
                                const active = methodology === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => { setMethodology(opt.value); setHasCustomEdits(false); }}
                                        className={`w-full text-left rounded-xl border px-3 py-2 transition cursor-pointer ${
                                            active
                                                ? 'border-[var(--blue)] bg-[var(--blue)] text-[var(--cream)]'
                                                : 'border-[var(--ink-hairline)] bg-[var(--cream)]/45 text-[var(--ink)] hover:border-[var(--blue)]/50'
                                        }`}
                                    >
                                        <div className="text-xs font-bold">{opt.label}</div>
                                        <div className={`text-[10px] mt-0.5 ${active ? 'text-[var(--cream-muted)]' : 'text-[var(--muted)]'}`}>
                                            {opt.note}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Trials */}
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)]">Target Trials</span>
                            <span className="text-xs font-bold text-[var(--ink)] tabular-nums">{targetTrials} trials</span>
                        </div>
                        <div className="grid grid-cols-7 gap-1">
                            {TRIAL_OPTIONS.map((count) => (
                                <button
                                    key={count}
                                    type="button"
                                    aria-pressed={targetTrials === count}
                                    onClick={() => { setTargetTrials(count); setHasCustomEdits(false); }}
                                    className={`h-8 rounded-lg border text-xs font-bold tabular-nums cursor-pointer transition ${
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

                    {/* Expectant Pause Slider + Live Mini Timer */}
                    <div className="rounded-xl border border-[var(--ink-hairline)] bg-[var(--cream)]/60 p-3 space-y-2.5">
                        <div className="flex items-center justify-between">
                            <label htmlFor="wait-time-slider" className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)] flex items-center gap-1.5">
                                <Timer size={13} /> Expectant Pause
                            </label>
                            <span className="text-xs font-extrabold text-[var(--ink)] tabular-nums">{waitTimeSeconds}s</span>
                        </div>
                        <input
                            id="wait-time-slider"
                            type="range"
                            min={2}
                            max={8}
                            step={1}
                            value={waitTimeSeconds}
                            onChange={(e) => { setWaitTimeSeconds(Number(e.target.value)); setHasCustomEdits(false); }}
                            className="w-full accent-[var(--blue)]"
                        />
                        <div className="flex items-center justify-between pt-1 border-t border-[var(--ink-hairline)]">
                            <span className={`text-xs font-extrabold tabular-nums ${timerRemaining === 0 ? 'text-amber-700' : 'text-[var(--blue)]'}`}>
                                {timerRemaining === 0 ? 'Prompt now' : `${timerRemaining}s remaining`}
                            </span>
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (timerRemaining === 0) setTimerRemaining(waitTimeSeconds);
                                        setTimerRunning((r) => !r);
                                    }}
                                    className="h-7 px-2.5 rounded-lg bg-[var(--blue)] text-[var(--cream)] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                >
                                    {timerRunning ? <><Pause size={11} /> Pause</> : <><Play size={11} /> Test cue</>}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setTimerRunning(false); setTimerRemaining(waitTimeSeconds); }}
                                    aria-label="Reset timer"
                                    className="h-7 w-7 rounded-lg border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--ink)] flex items-center justify-center cursor-pointer"
                                >
                                    <RotateCcw size={11} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Reinforcement */}
                    <label className="block">
                        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)] mb-1.5">Reinforcement Schedule</span>
                        <select
                            value={reinforcementRatio}
                            onChange={(e) => { setReinforcementRatio(e.target.value); setHasCustomEdits(false); }}
                            className="w-full h-9 rounded-xl border border-[var(--ink-hairline)] bg-[var(--cream)] px-3 text-xs font-bold text-[var(--ink)]"
                        >
                            {REINFORCEMENT_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                    </label>

                    {/* Accommodations */}
                    <div>
                        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)] mb-1.5">
                            Accommodations ({accommodations.length})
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
                                        className={`px-2 py-1 rounded-full border text-[10px] font-bold transition cursor-pointer ${
                                            selected
                                                ? 'border-[var(--blue)] bg-[var(--blue)]/10 text-[var(--blue)]'
                                                : 'border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--muted)]'
                                        }`}
                                    >
                                        {item}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Habits */}
                    <div>
                        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)] mb-1.5">
                            Strengths & Habits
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
                                        className={`px-2 py-1 rounded-full border text-[10px] font-bold transition cursor-pointer ${
                                            selected
                                                ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                                                : 'border-[var(--ink-hairline)] bg-[var(--surface-white)] text-[var(--muted)]'
                                        }`}
                                    >
                                        {habit}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Directive */}
                    <label className="block">
                        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)] mb-1.5">
                            Educator Directive
                        </span>
                        <textarea
                            rows={2}
                            value={teacherCommand}
                            onChange={(e) => { setTeacherCommand(e.target.value); setHasCustomEdits(false); }}
                            placeholder="e.g. Fade verbal echo after trial 5; offer visual break card if latency > 6s."
                            className="w-full rounded-xl border border-[var(--ink-hairline)] bg-[var(--cream)] p-2.5 text-xs font-semibold text-[var(--ink)] resize-none"
                        />
                    </label>

                    {/* Save Named Draft */}
                    <div className="pt-3 border-t border-[var(--ink-hairline)] flex gap-2">
                        <input
                            value={draftName}
                            onChange={(e) => setDraftName(e.target.value)}
                            placeholder="Draft name (optional)"
                            className="flex-1 h-9 rounded-xl border border-[var(--ink-hairline)] bg-[var(--cream)] px-3 text-xs font-semibold text-[var(--ink)] min-w-0"
                        />
                        <button
                            type="button"
                            onClick={handleSaveDraft}
                            className="h-9 px-3 rounded-xl bg-[var(--blue)] text-[var(--cream)] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                        >
                            <Save size={13} /> Save
                        </button>
                    </div>
                </aside>

                {/* Right Live Interactive Studio */}
                <section aria-label="Live editable session blueprint" className="space-y-4">
                    {/* Command Summary Header */}
                    {engineBlueprint && (
                        <div className="kramik-command-surface rounded-2xl text-[var(--cream)] p-5 sm:p-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                                    <span className="px-2.5 py-0.5 rounded-full bg-white/15">{engineBlueprint.domain || 'Intervention'}</span>
                                    <span className="px-2.5 py-0.5 rounded-full bg-white/15">{targetTrials} trials</span>
                                    <span className="px-2.5 py-0.5 rounded-full bg-white/15">{waitTimeSeconds}s pause</span>
                                    <span className="px-2.5 py-0.5 rounded-full bg-[var(--sunflower)] text-[var(--ink)]">
                                        {engineBlueprint.quantumInsights.trajectory || 'BASELINE'}
                                    </span>
                                </div>
                                <span className="text-xs font-bold text-[var(--cream-muted)]">
                                    Current Tier: <strong className="text-[var(--cream)]">{currentTier}</strong>
                                </span>
                            </div>

                            <h2 className="font-headline text-2xl sm:text-3xl font-extrabold mt-3 text-[var(--cream)]">
                                {engineBlueprint.recommendedStrategy}
                            </h2>

                            {/* Prompt Hierarchy Ladder */}
                            <div className="mt-4 pt-3 border-t border-white/15">
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--cream-muted)] mb-2">
                                    Prompt Hierarchy Ladder (least → most support)
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                    {PROMPT_LADDER.map((tier) => {
                                        const active = currentTier.toLowerCase().includes(tier.toLowerCase().split(' ')[0]);
                                        return (
                                            <span
                                                key={tier}
                                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                                    active
                                                        ? 'bg-[var(--sunflower)] text-[var(--ink)] border-[var(--sunflower)]'
                                                        : 'bg-white/10 text-[var(--cream-muted)] border-white/15'
                                                }`}
                                            >
                                                {tier}
                                            </span>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Animated 3-phase split bar */}
                            <div className="mt-4 space-y-1.5">
                                <div className="kramik-phase-bar">
                                    <motion.span
                                        animate={{ width: `${(warmupMinutes / totalMinutes) * 100}%` }}
                                        transition={{ duration: 0.3 }}
                                        className="bg-[var(--teal)] h-full rounded-l-full"
                                    />
                                    <motion.span
                                        animate={{ width: `${(coreMinutes / totalMinutes) * 100}%` }}
                                        transition={{ duration: 0.3 }}
                                        className="bg-[var(--sunflower)] h-full"
                                    />
                                    <motion.span
                                        animate={{ width: `${(cooldownMinutes / totalMinutes) * 100}%` }}
                                        transition={{ duration: 0.3 }}
                                        className="bg-emerald-300 h-full rounded-r-full"
                                    />
                                </div>
                                <div className="flex flex-wrap justify-between gap-2 text-[10px] font-bold text-[var(--cream-muted)] tabular-nums">
                                    <span>Warm-up {warmupMinutes}m · Core {coreMinutes}m · Cool-down {cooldownMinutes}m</span>
                                    <span className="text-[var(--cream)]">{totalMinutes} min total</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {simulation && (
                        <motion.div
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-950 px-4 py-3 text-xs font-bold flex flex-wrap items-center gap-x-5 gap-y-1 no-print"
                        >
                            <span className="uppercase tracking-wider text-emerald-800">Simulated trial logged to engine</span>
                            <span>{simulation.trialsCount} trials</span>
                            <span>{simulation.independentRate}% independent</span>
                            <span>{simulation.avgLatency}s avg latency</span>
                        </motion.div>
                    )}

                    {/* Right-pane Tabs */}
                    <div className="flex flex-wrap gap-1.5 no-print" role="tablist" aria-label="Blueprint view">
                        {[
                            { id: 'blueprint' as const, label: 'Editable Blueprint', count: coreSteps.length },
                            { id: 'rationale' as const, label: 'Engine Rationale & Checklist', count: checklistItems.length },
                            { id: 'drafts' as const, label: 'Saved Drafts', count: childDrafts.length },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={rightTab === tab.id}
                                onClick={() => setRightTab(tab.id)}
                                className={`h-9 px-3.5 rounded-full border text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition ${
                                    rightTab === tab.id
                                        ? 'bg-[var(--blue)] border-[var(--blue)] text-[var(--cream)]'
                                        : 'bg-[var(--surface-white)] border-[var(--ink-hairline)] text-[var(--muted)] hover:text-[var(--ink)]'
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${rightTab === tab.id ? 'bg-white/20 text-[var(--cream)]' : 'bg-[var(--cream)] text-[var(--ink)]'}`}>
                                    {tab.count}
                                </span>
                            </button>
                        ))}
                    </div>

                    <AnimatePresence mode="wait">
                        {rightTab === 'blueprint' && (
                            <motion.div
                                key="tab-blueprint"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-4"
                            >
                                {/* Phase 1: Warm-up */}
                                <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-5 space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h3 className="font-headline text-lg font-extrabold text-[var(--ink)]">
                                            Phase 1 · Warm-Up & Materials
                                        </h3>
                                        <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--muted)] tabular-nums">
                                            <Clock3 size={13} />
                                            <input
                                                type="number"
                                                min={1}
                                                max={20}
                                                value={warmupMinutes}
                                                onChange={(e) => { setWarmupMinutes(Math.max(1, Number(e.target.value) || 1)); setHasCustomEdits(true); }}
                                                className="w-14 h-7 rounded-lg border border-[var(--ink-hairline)] bg-[var(--cream)] px-2 text-center text-[var(--ink)]"
                                            />
                                            <span>min</span>
                                        </label>
                                    </div>
                                    <input
                                        value={warmupActivity}
                                        onChange={(e) => { setWarmupActivity(e.target.value); setHasCustomEdits(true); }}
                                        aria-label="Warm-up activity"
                                        className="w-full h-10 rounded-xl border border-[var(--ink-hairline)] bg-[var(--cream)]/60 px-3 text-sm font-semibold text-[var(--ink)]"
                                    />
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {materials.map((mat) => (
                                            <span key={mat} className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--cream)] border border-[var(--ink-hairline)] text-[var(--ink)]">
                                                {mat}
                                                <button
                                                    type="button"
                                                    onClick={() => { setMaterials((prev) => prev.filter((m) => m !== mat)); setHasCustomEdits(true); }}
                                                    aria-label={`Remove ${mat}`}
                                                    className="text-[var(--muted)] hover:text-rose-700 cursor-pointer no-print"
                                                >
                                                    <X size={11} />
                                                </button>
                                            </span>
                                        ))}
                                        <div className="inline-flex items-center gap-1 no-print">
                                            <input
                                                value={newMaterial}
                                                onChange={(e) => setNewMaterial(e.target.value)}
                                                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addMaterial(); } }}
                                                placeholder="+ material"
                                                className="h-7 w-28 rounded-full border border-dashed border-[var(--border-strong)] bg-transparent px-2.5 text-[11px] font-semibold text-[var(--ink)]"
                                            />
                                            {newMaterial.trim() && (
                                                <button type="button" onClick={addMaterial} className="h-7 px-2 rounded-full bg-[var(--blue)] text-[var(--cream)] text-[10px] font-bold cursor-pointer">
                                                    Add
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Phase 2: Editable Core Intervention */}
                                <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-5 space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h3 className="font-headline text-lg font-extrabold text-[var(--ink)]">
                                            Phase 2 · Core Protocol Steps
                                        </h3>
                                        <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--muted)] tabular-nums">
                                            <Clock3 size={13} />
                                            <input
                                                type="number"
                                                min={2}
                                                max={60}
                                                value={coreMinutes}
                                                onChange={(e) => { setCoreMinutes(Math.max(2, Number(e.target.value) || 2)); setHasCustomEdits(true); }}
                                                className="w-14 h-7 rounded-lg border border-[var(--ink-hairline)] bg-[var(--cream)] px-2 text-center text-[var(--ink)]"
                                            />
                                            <span>min · {targetTrials} trials</span>
                                        </label>
                                    </div>

                                    <ol className="space-y-2">
                                        {coreSteps.map((step, index) => (
                                            <li key={`${index}-${step.slice(0, 12)}`} className="flex items-start gap-2.5 rounded-xl border border-[var(--ink-hairline)] bg-[var(--cream)]/50 p-3">
                                                <span className="w-6 h-6 rounded-full bg-[var(--blue)] text-[var(--cream)] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                                                    {index + 1}
                                                </span>

                                                {editingStepIdx === index ? (
                                                    <div className="flex-1 flex flex-col sm:flex-row gap-2">
                                                        <input
                                                            value={editingStepValue}
                                                            onChange={(e) => setEditingStepValue(e.target.value)}
                                                            onKeyDown={(e) => { if (e.key === 'Enter') commitStepEdit(); if (e.key === 'Escape') setEditingStepIdx(null); }}
                                                            autoFocus
                                                            className="flex-1 h-8 rounded-lg border border-[var(--blue)] bg-white px-2.5 text-xs font-semibold text-[var(--ink)]"
                                                        />
                                                        <button type="button" onClick={commitStepEdit} className="h-8 px-3 rounded-lg bg-[var(--blue)] text-[var(--cream)] text-xs font-bold cursor-pointer">
                                                            Done
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <span className="flex-1 text-sm text-[var(--ink)] leading-relaxed">{step}</span>
                                                        <div className="flex items-center gap-0.5 shrink-0 no-print">
                                                            <button type="button" onClick={() => moveStep(index, -1)} disabled={index === 0} aria-label="Move step up" className="w-7 h-7 rounded-lg hover:bg-[var(--cream)] text-[var(--muted)] hover:text-[var(--ink)] disabled:opacity-30 flex items-center justify-center cursor-pointer">
                                                                <ArrowUp size={13} />
                                                            </button>
                                                            <button type="button" onClick={() => moveStep(index, 1)} disabled={index === coreSteps.length - 1} aria-label="Move step down" className="w-7 h-7 rounded-lg hover:bg-[var(--cream)] text-[var(--muted)] hover:text-[var(--ink)] disabled:opacity-30 flex items-center justify-center cursor-pointer">
                                                                <ArrowDown size={13} />
                                                            </button>
                                                            <button type="button" onClick={() => { setEditingStepIdx(index); setEditingStepValue(step); }} aria-label="Edit step" className="w-7 h-7 rounded-lg hover:bg-[var(--cream)] text-[var(--muted)] hover:text-[var(--blue)] flex items-center justify-center cursor-pointer">
                                                                <Pencil size={13} />
                                                            </button>
                                                            <button type="button" onClick={() => removeStep(index)} aria-label="Remove step" className="w-7 h-7 rounded-lg hover:bg-rose-50 text-[var(--muted)] hover:text-rose-700 flex items-center justify-center cursor-pointer">
                                                                <Trash2 size={13} />
                                                            </button>
                                                        </div>
                                                    </>
                                                )}
                                            </li>
                                        ))}
                                    </ol>

                                    <div className="flex gap-2 pt-1 no-print">
                                        <input
                                            value={newStep}
                                            onChange={(e) => setNewStep(e.target.value)}
                                            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomStep(); } }}
                                            placeholder="Add a custom protocol step…"
                                            className="flex-1 h-9 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--cream)]/30 px-3 text-xs font-semibold text-[var(--ink)]"
                                        />
                                        <button
                                            type="button"
                                            onClick={addCustomStep}
                                            disabled={!newStep.trim()}
                                            className="h-9 px-3.5 rounded-xl bg-[var(--blue)] text-[var(--cream)] text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                                        >
                                            <Plus size={14} /> Add step
                                        </button>
                                    </div>
                                </div>

                                {/* Phase 3: Cool-down */}
                                <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-5 space-y-2.5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h3 className="font-headline text-lg font-extrabold text-[var(--ink)]">
                                            Phase 3 · Cool-Down & Generalization
                                        </h3>
                                        <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--muted)] tabular-nums">
                                            <Clock3 size={13} />
                                            <input
                                                type="number"
                                                min={1}
                                                max={20}
                                                value={cooldownMinutes}
                                                onChange={(e) => { setCooldownMinutes(Math.max(1, Number(e.target.value) || 1)); setHasCustomEdits(true); }}
                                                className="w-14 h-7 rounded-lg border border-[var(--ink-hairline)] bg-[var(--cream)] px-2 text-center text-[var(--ink)]"
                                            />
                                            <span>min</span>
                                        </label>
                                    </div>
                                    <textarea
                                        rows={2}
                                        value={cooldownNote}
                                        onChange={(e) => { setCooldownNote(e.target.value); setHasCustomEdits(true); }}
                                        className="w-full rounded-xl border border-[var(--ink-hairline)] bg-[var(--cream)]/55 p-3 text-xs font-semibold text-[var(--ink)] resize-none"
                                    />
                                </div>
                            </motion.div>
                        )}

                        {rightTab === 'rationale' && engineBlueprint && (
                            <motion.div
                                key="tab-rationale"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.2 }}
                                className="grid md:grid-cols-2 gap-4"
                            >
                                <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-5">
                                    <h3 className="font-headline text-base font-extrabold text-[var(--ink)] mb-3">
                                        Why this plan was recommended
                                    </h3>
                                    <ul className="space-y-2.5 text-xs text-[var(--muted)] leading-relaxed">
                                        {engineBlueprint.explainableAdaptations.map((line, i) => (
                                            <li key={i} className="flex items-start gap-2">
                                                <CheckCircle2 size={14} className="text-[var(--teal-ink)] shrink-0 mt-0.5" />
                                                <span>{line}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-5">
                                    <h3 className="font-headline text-base font-extrabold text-[var(--ink)] mb-3">
                                        Pre-session readiness checklist
                                    </h3>
                                    <ul className="space-y-2.5">
                                        {checklistItems.map((item) => {
                                            const checked = Boolean(checkedChecklist[item.id]);
                                            return (
                                                <li key={item.id}>
                                                    <label className="flex items-start gap-2.5 text-xs font-semibold text-[var(--ink)] cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            onChange={() => setCheckedChecklist((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                                                            className="mt-0.5 accent-[var(--blue)]"
                                                        />
                                                        <span className={checked ? 'line-through text-[var(--muted)]' : ''}>{item.label}</span>
                                                    </label>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            </motion.div>
                        )}

                        {rightTab === 'drafts' && (
                            <motion.div
                                key="tab-drafts"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.2 }}
                                className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-5 space-y-3"
                            >
                                <div className="flex items-center justify-between">
                                    <h3 className="font-headline text-base font-extrabold text-[var(--ink)] flex items-center gap-2">
                                        <Layers size={16} /> Saved Blueprints for {child.name}
                                    </h3>
                                    <span className="text-xs font-bold text-[var(--muted)]">{childDrafts.length} saved</span>
                                </div>

                                {childDrafts.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-[var(--border-strong)] p-8 text-center text-xs text-[var(--muted)]">
                                        No saved drafts for {child.name} yet. Click <strong>Save</strong> in the left Controls panel to snapshot any customized session plan.
                                    </div>
                                ) : (
                                    <div className="divide-y divide-[var(--ink-hairline)]">
                                        {childDrafts.map((draft) => (
                                            <div key={draft.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                                                <div>
                                                    <div className="text-sm font-bold text-[var(--ink)]">{draft.label}</div>
                                                    <div className="text-[11px] font-semibold text-[var(--muted)] mt-0.5">
                                                        {draft.targetTrials} trials · {draft.waitTimeSeconds}s pause · {draft.coreSteps.length} steps · {new Date(draft.savedAt).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleLoadDraft(draft)}
                                                        className="h-8 px-3 rounded-lg bg-[var(--blue)] text-[var(--cream)] text-xs font-bold cursor-pointer"
                                                    >
                                                        Load
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteDraft(draft.id)}
                                                        aria-label={`Delete ${draft.label}`}
                                                        className="h-8 w-8 rounded-lg border border-[var(--ink-hairline)] text-[var(--muted)] hover:text-rose-700 flex items-center justify-center cursor-pointer"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {exportPlan && (
                        <div className="rounded-2xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] p-4 flex flex-wrap items-center justify-between gap-3 no-print">
                            <span className="text-xs font-bold text-[var(--muted)]">
                                Export includes all custom step edits &amp; materials
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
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
                </section>
            </div>

            {/* Sticky Handoff Bar */}
            {engineBlueprint && (
                <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--ink-hairline)] bg-[var(--surface-white)]/92 backdrop-blur px-4 py-3 no-print">
                    <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
                        <span className="hidden sm:inline-flex items-center gap-2 text-xs font-bold text-[var(--muted)]">
                            <ClipboardList size={14} />
                            {targetTrials} trials · {waitTimeSeconds}s cue · {totalMinutes} min plan
                        </span>
                        <div className="flex flex-wrap items-center gap-2 ml-auto">
                            <button
                                type="button"
                                onClick={handleRunSimulation}
                                className="h-10 px-4 rounded-xl border border-[var(--ink-hairline)] bg-[var(--cream)] text-xs font-bold text-[var(--ink)] hover:bg-[var(--beech)] inline-flex items-center gap-1.5 cursor-pointer"
                            >
                                <Play size={14} /> Simulate run
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate(`/app/log/${child.id}`)}
                                className="h-10 px-4 rounded-xl border border-[var(--ink-hairline)] bg-[var(--surface-white)] text-xs font-bold text-[var(--ink)] hover:bg-[var(--cream)] inline-flex items-center gap-1.5 cursor-pointer"
                            >
                                <NotebookPen size={14} /> Log note
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate(`/app/studio?childId=${child.id}&goalId=${goal.id}&trials=${targetTrials}&wait=${waitTimeSeconds}`)}
                                className="kramik-sheen-btn h-10 px-5 rounded-xl bg-[var(--blue)] text-[var(--cream)] text-xs font-extrabold hover:bg-[var(--blue-ink)] inline-flex items-center gap-1.5 cursor-pointer"
                            >
                                <CalendarDays size={15} /> <span>Launch in Live Studio</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
