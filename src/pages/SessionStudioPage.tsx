import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Activity, ArrowLeft, CheckCircle2, ClipboardList, Clock3, Gauge, Lightbulb, LockKeyhole, Mic2, MousePointer2, Hand, Save, Star, Undo2 } from 'lucide-react';
import { useChildren } from '@/hooks/useChildren';
import { useAuth } from '@/context/AuthContext';
import { getEngineChildId, getEngineGoalId, getKramikEngine } from '@/lib/kramikEngine';

type PromptLevel = 'Independent' | 'Verbal Cue' | 'Gestural Cue' | 'Partial Physical' | 'Full Physical';
interface Trial { [key: string]: unknown; promptLevel: PromptLevel; response: string; latencySeconds: number; trialNum: number }

const promptOptions: Array<{ level: PromptLevel; label: string; detail: string; icon: typeof Star; className: string }> = [
    { level: 'Independent', label: 'Independent', detail: 'No prompt', icon: Star, className: 'border-[var(--color-border)] bg-[var(--surface-soft)] text-[var(--color-primary)] hover:bg-[var(--surface-tint)]' },
    { level: 'Verbal Cue', label: 'Verbal cue', detail: 'Indirect / direct', icon: Mic2, className: 'border-[var(--color-border)] bg-[var(--surface-soft)] text-[var(--color-primary)] hover:bg-[var(--surface-tint)]' },
    { level: 'Gestural Cue', label: 'Gestural cue', detail: 'Point / model', icon: MousePointer2, className: 'border-[var(--color-border)] bg-[var(--surface-soft)] text-[var(--color-primary)] hover:bg-[var(--surface-tint)]' },
    { level: 'Partial Physical', label: 'Partial physical', detail: 'Elbow / wrist guide', icon: Hand, className: 'border-[var(--color-border)] bg-[var(--surface-soft)] text-[var(--color-primary)] hover:bg-[var(--surface-tint)]' },
    { level: 'Full Physical', label: 'Full physical', detail: 'Hand-over-hand', icon: Hand, className: 'border-[var(--color-border)] bg-[var(--surface-soft)] text-[var(--color-primary)] hover:bg-[var(--surface-tint)]' },
];

export function SessionStudioPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { children } = useChildren();
    const { teacherId } = useAuth();
    const initialChildId = searchParams.get('childId');
    const initialGoalId = searchParams.get('goalId');
    const paramTrials = Number(searchParams.get('trials'));
    const paramWait = Number(searchParams.get('wait'));
    const targetTrials = paramTrials >= 1 && paramTrials <= 50 ? paramTrials : 10;
    const startingChild = (initialChildId && children.find((c) => c.id === initialChildId)) || children[0];
    const startingGoal = (initialGoalId && startingChild?.goals.find((g) => g.id === initialGoalId)) || startingChild?.goals[0];
    const [selectedChildId, setSelectedChildId] = useState(startingChild?.id || '');
    const [selectedGoalId, setSelectedGoalId] = useState(startingGoal?.id || '');
    const [trials, setTrials] = useState<Trial[]>([]);
    const [latency, setLatency] = useState(paramWait >= 1 && paramWait <= 30 ? String(paramWait) : '3');
    const [saved, setSaved] = useState(false);

    // Sync selection whenever URL query params change
    useEffect(() => {
        if (paramWait >= 1 && paramWait <= 30) setLatency(String(paramWait));
        if (!initialChildId) return;
        const targetChild = children.find((c) => c.id === initialChildId);
        if (!targetChild) return;
        const targetGoal = (initialGoalId && targetChild.goals.find((g) => g.id === initialGoalId)) || targetChild.goals[0];
        setSelectedChildId(targetChild.id);
        setSelectedGoalId(targetGoal?.id || '');
        setTrials([]);
        setSaved(false);
    }, [initialChildId, initialGoalId, paramWait, children]);

    const child = children.find((item) => item.id === selectedChildId) || children[0];
    const goal = child?.goals.find((g) => g.id === selectedGoalId) || child?.goals[0];
    const engineChildId = child ? getEngineChildId(child.id) : null;
    const engineGoalId = child && goal ? getEngineGoalId(child.id, goal.text) : null;
    const live = useMemo(() => getKramikEngine().QuantumEngine.evaluateLiveSession(trials), [trials]);

    const recordTrial = (promptLevel: PromptLevel) => {
        setSaved(false);
        setTrials((current) => [...current, {
            promptLevel,
            response: promptLevel === 'Independent' ? 'Success' : 'Prompted',
            latencySeconds: Math.max(1, Number(latency) || 3),
            trialNum: current.length + 1,
        }]);
    };

    const concludeSession = () => {
        if (!engineChildId || !engineGoalId || trials.length === 0) return;
        const engine = getKramikEngine();
        engine.storage.db.sessions.push({
            id: `sess_live_${Date.now()}`,
            studentId: engineChildId,
            goalId: engineGoalId,
            educatorId: teacherId || 'usr_teacher_ananya',
            date: new Date().toISOString(),
            durationMinutes: 15,
            trialsRecorded: trials.length,
            outcomes: trials,
            isSimulated: false,
            educatorObservation: `Live Session Studio recording: ${trials.length} discrete trials. ${live.intraSessionFading}.`,
        });
        engine.storage.save();
        setSaved(true);
    };

    if (!child || !goal) return <div className="py-16 text-center text-[var(--color-text-muted)]">No authorized learner with an active goal is available.</div>;

    return (
        <div className="py-8 sm:py-10 pb-24">
            <div className="flex items-center gap-3 mb-8">
                <button onClick={() => navigate('/app')} className="p-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"><ArrowLeft size={18} /></button>
                <div><h1 className="text-3xl font-bold tracking-tight text-[var(--color-text)]">Session Studio</h1><p className="text-xs text-[var(--color-text-muted)] mt-1">Record learner responses as the session unfolds.</p></div>
                <span className="ml-auto hidden sm:inline-flex items-center gap-2 rounded-full bg-emerald-50 text-emerald-700 px-3 py-1.5 text-xs"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Session signals update as you record</span>
            </div>

            <div className="grid xl:grid-cols-[1fr_320px] gap-6">
                <div className="space-y-5">
                    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-full bg-[var(--blue)] text-[var(--cream)] flex items-center justify-center font-bold">{child.name.slice(0, 2).toUpperCase()}</div>
                            <div><div className="flex items-center gap-2"><h2 className="font-bold text-[var(--color-text)]">{child.name}</h2><span className="text-[10px] px-2 py-1 rounded bg-[var(--surface-tint)] text-[var(--color-primary)] font-mono">Learner record</span></div><p className="text-xs text-[var(--color-text-muted)] mt-1">Goal: {goal.text}</p></div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <select value={selectedChildId} onChange={(event) => { const next = children.find((c) => c.id === event.target.value); setSelectedChildId(event.target.value); setSelectedGoalId(next?.goals[0]?.id || ''); setTrials([]); setSaved(false); }} className="rounded-full border border-[var(--ink-hairline)] bg-[var(--cream)] px-3.5 py-2 text-xs font-bold text-[var(--ink)]">
                                {children.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                            </select>
                            {child.goals.length > 1 && (
                                <select value={goal.id} onChange={(event) => { setSelectedGoalId(event.target.value); setTrials([]); setSaved(false); }} className="rounded-full border border-[var(--ink-hairline)] bg-[var(--cream)] px-3.5 py-2 text-xs font-bold text-[var(--ink)] max-w-[240px]">
                                    {child.goals.map((g) => <option key={g.id} value={g.id}>{g.text}</option>)}
                                </select>
                            )}
                            <button
                                type="button"
                                onClick={() => navigate(`/app/prepare/${child.id}?goalId=${goal.id}`)}
                                className="rounded-full border border-[var(--blue)]/30 bg-[var(--blue)]/10 px-3.5 py-2 text-xs font-bold text-[var(--blue)] hover:bg-[var(--blue)]/15 inline-flex items-center gap-1.5 cursor-pointer"
                            >
                                <ClipboardList size={14} /> Open blueprint
                            </button>
                        </div>
                    </div>

                    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl shadow-sm overflow-hidden">
                        <div className="p-5 border-b border-[var(--color-border)] flex items-start justify-between gap-4"><div><h2 className="font-bold text-[var(--color-text)]">Live prompt hierarchy</h2><p className="text-xs text-[var(--color-text-muted)] mt-1">Record one prompt level for each discrete trial. Responses inform the next session review.</p></div><span className="text-xs font-mono text-[var(--color-text-muted)]">{trials.length} trials recorded</span></div>
                        <div className="p-5 grid grid-cols-2 sm:grid-cols-5 gap-3">
                            {promptOptions.map(({ level, label, detail, icon: Icon, className }) => <button key={level} onClick={() => recordTrial(level)} className={`min-h-[112px] rounded-xl border p-3 flex flex-col items-center justify-center gap-2 transition-all active:scale-95 ${className}`}><Icon size={22} /><span className="text-xs font-bold">{label}</span><span className="text-[10px] opacity-80 text-center">{detail}</span></button>)}
                        </div>
                        <div className="px-5 pb-5"><label className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)]">Latency for next trial <input type="number" min="1" max="30" value={latency} onChange={(event) => setLatency(event.target.value)} className="w-20 rounded-lg border border-[var(--color-border)] px-2 py-1.5 text-[var(--color-text)]" /> seconds</label></div>
                    </div>

                    <div className="bg-[var(--blue)] text-[var(--cream)] rounded-2xl p-5 shadow-lg">
                        <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2 text-[var(--sunflower)]"><Activity size={17} /><span className="text-[10px] font-bold tracking-[0.1em]">SESSION SIGNALS</span></div><span className="text-xs text-[var(--cream-muted)]">Local analysis</span></div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5"><div><p className="text-[10px] text-[var(--cream-muted)] uppercase">Prompt fading</p><p className="font-semibold text-sm text-[var(--sunflower)] mt-1">{live.intraSessionFading}</p></div><div><p className="text-[10px] text-[var(--cream-muted)] uppercase">Mean latency</p><p className="font-semibold text-sm text-[var(--cream)] mt-1">{live.currentMeanLatency}s</p></div><div><p className="text-[10px] text-[var(--cream-muted)] uppercase">Independent</p><p className="font-semibold text-sm text-[var(--sunflower)] mt-1">{live.independentRate}%</p></div><div><p className="text-[10px] text-[var(--cream-muted)] uppercase">Latest prompt</p><p className="font-semibold text-sm text-[var(--cream)] mt-1">{live.latestPromptLevel}</p></div></div>
                        <div className="mt-5 pt-4 border-t border-white/15 flex gap-2 text-xs text-[var(--cream-muted)]"><Lightbulb size={15} className="text-[var(--sunflower)] shrink-0" /> {live.liveRecommendation}</div>
                    </div>

                    {trials.length > 0 && <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5"><div className="flex items-center justify-between gap-3 mb-3"><h3 className="font-bold text-sm">Recorded trial stream</h3><div className="flex items-center gap-3"><button type="button" onClick={() => { setTrials((curr) => curr.slice(0, -1)); setSaved(false); }} className="text-xs font-semibold text-[var(--color-primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"><Undo2 size={13} /> Undo last</button><button type="button" onClick={() => { setTrials([]); setSaved(false); }} className="text-xs text-[var(--color-danger)] hover:underline cursor-pointer">Clear</button></div></div><div className="flex flex-wrap gap-2">{trials.map((trial) => <span key={trial.trialNum} className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-soft)] border border-[var(--color-border)] text-[10px] font-mono text-[var(--color-text)]">#{trial.trialNum} {trial.promptLevel} · {trial.latencySeconds}s</span>)}</div></div>}
                </div>
                <aside className="space-y-5">
                    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 shadow-sm"><div className="flex items-center gap-2 text-[var(--color-primary)] mb-4"><Gauge size={17} /><span className="text-[10px] font-mono font-bold uppercase tracking-wider">Baseline guidance</span></div><h3 className="font-bold text-[var(--color-text)]">Least-to-most protocol</h3><p className="text-xs leading-relaxed text-[var(--color-text-muted)] mt-2">Offer an independent opportunity first. Increase support only when the learner needs it, then record the lowest prompt that enabled the response.</p><div className="mt-4 flex items-center gap-2 text-xs text-[var(--color-text-muted)]"><LockKeyhole size={14} className="text-[var(--color-success)]" /> Access is scoped to this learner</div></div>
                    <div className="bg-[var(--surface-soft)] border border-[var(--color-border)] rounded-2xl p-5"><div className="flex items-center gap-2 text-[var(--color-primary)] mb-3"><Clock3 size={17} /><span className="text-[10px] font-bold uppercase tracking-wider">Session target</span></div><p className="text-3xl font-bold text-[var(--color-primary)]">{trials.length}<span className="text-sm font-normal text-[var(--color-text-muted)]"> / {targetTrials} trials</span></p><div className="w-full h-2 rounded-full bg-white/70 overflow-hidden mt-2.5"><div className="h-full bg-[var(--blue)] transition-all duration-300" style={{ width: `${Math.min(100, (trials.length / targetTrials) * 100)}%` }} /></div><p className="text-xs text-[var(--color-text-muted)] mt-2">Record enough responses to review this session alongside the learner’s other observations.</p></div>
                    <button disabled={trials.length === 0 || saved} onClick={concludeSession} className="w-full rounded-xl bg-[var(--color-primary)] text-white py-3.5 text-sm font-bold shadow-sm hover:bg-[var(--color-primary-hover)] disabled:opacity-50 flex items-center justify-center gap-2">{saved ? <><CheckCircle2 size={17} /> Session saved</> : <><Save size={17} /> Conclude and save session</>}</button>
                </aside>
            </div>
        </div>
    );
}




