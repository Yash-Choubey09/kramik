import { useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Printer, ClipboardList, AlertCircle, CheckCircle2, Clock, Signal, Heart, Target, ListChecks } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChildren } from '@/hooks/useChildren';
import bubbleImg from '@/assets/session_visuals/bubble_pop_visual.svg';
import mirrorImg from '@/assets/session_visuals/mirror_mimic_visual.svg';
import { ImageCarousel } from '@/components/ImageCarousel';
import { ExportButtons } from '@/components/ExportButtons';
import { getEngineChildId, getEngineGoalId, getKramikEngine } from '@/lib/kramikEngine';

interface SessionPlanResponse {
    activities: { name: string; description: string }[];
    vocabulary: { word: string; description: string }[];
    strategy: string;
    quantum: {
        trajectory?: string;
        sessionQualityScore?: number;
        fadingVelocityPct?: number;
        currentIndependenceRate?: number;
    };
}

function getRelevantSessionVisual(goalText: string, activityName: string) {
    const context = `${goalText} ${activityName}`.toLowerCase();
    if (/(eye contact|greeting|imitat|mirror|social|joint attention)/.test(context)) {
        return { src: mirrorImg, label: 'Mirror mimic · face-to-face interaction' };
    }
    if (/(focus|attention|engage|sensory|bubble)/.test(context)) {
        return { src: bubbleImg, label: 'Bubble focus · shared attention' };
    }
    return { src: mirrorImg, label: 'Face-to-face connection · modeled interaction' };
}

export function SessionPlanPage() {
    const { childId } = useParams();
    const [searchParams] = useSearchParams();
    const goalId = searchParams.get('goalId');
    const navigate = useNavigate();
    const { children } = useChildren();

    const child = children.find((c) => c.id === childId);
    const goal = (goalId ? child?.goals.find((g) => g.id === goalId) : child?.goals[0]) || null;

    const [hasStarted, setHasStarted] = useState(false);
    const [duration, setDuration] = useState('15 mins');
    const [difficulty, setDifficulty] = useState('Beginner');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [plan, setPlan] = useState<SessionPlanResponse | null>(null);
    const [simulation, setSimulation] = useState<{ trialsCount: number; independentRate: number; avgLatency: number } | null>(null);
    const relevantVisual = plan ? getRelevantSessionVisual(goal?.text || '', plan.activities[0]?.name || '') : null;
    const handleGenerate = () => {
        if (!child || !goal) return;
        setHasStarted(true);
        setLoading(true);
        setError(null);
        try {
            const engine = getKramikEngine();
            const engineChildId = getEngineChildId(child.id);
            const engineGoalId = getEngineGoalId(child.id, goal.text);
            if (!engineChildId || !engineGoalId) throw new Error('This student is not yet mapped into the clinical workspace.');
            const generated = engine.AIInterventionAssistant.generatePlan(engineChildId, engineGoalId, {
                methodology: 'auto',
                targetTrials: Math.max(5, Math.round(Number(duration.split(' ')[0]) / 1.5)),
            });
            if (!generated) throw new Error('The intervention engine could not generate a plan for this goal.');
            const generatedPlan = generated as {
                recommendedStrategy?: string;
                quantumInsights?: SessionPlanResponse['quantum'];
                warmup: { activity: string; materials: string[] };
                coreIntervention: { activity: string; promptingSequence: string[] };
                sessionBlueprint: {
                    warmup: { activity: string; materials: string[] };
                    coreIntervention: { activity: string; promptingSequence: string[] };
                };
            };
            const blueprint = generatedPlan.sessionBlueprint;
            setPlan({
                activities: [
                    { name: blueprint.warmup.activity, description: `Materials: ${blueprint.warmup.materials.join(', ')}.` },
                    { name: blueprint.coreIntervention.activity, description: blueprint.coreIntervention.promptingSequence.join(' ') },
                ],
                vocabulary: [{ word: 'Independent response', description: 'Allow an expectant pause before prompting.' }],
                strategy: String(generatedPlan.recommendedStrategy || 'Adaptive intervention protocol'),
                quantum: generatedPlan.quantumInsights || {},
            });
        } catch (generationError) {
            setError(generationError instanceof Error ? generationError.message : 'Unable to generate an intervention plan.');
        } finally {
            setLoading(false);
        }
    };

    const handleRunSimulation = () => {
        if (!child || !goal) return;
        const engineChildId = getEngineChildId(child.id);
        const engineGoalId = getEngineGoalId(child.id, goal.text);
        if (!engineChildId || !engineGoalId) {
            setError('This learner or goal could not be matched to the session workspace.');
            return;
        }
        try {
            const result = getKramikEngine().AIInterventionAssistant.simulateSession(engineChildId, engineGoalId, {
                methodology: 'auto',
                targetTrials: Math.max(5, Math.round(Number(duration.split(' ')[0]) / 1.5)),
            });
            setSimulation({
                trialsCount: Number(result.trialsCount || 0),
                independentRate: Number(result.independentRate || 0),
                avgLatency: Number(result.avgLatency || 0),
            });
            const updatedQuantum = result.quantumPostEvaluation as SessionPlanResponse['quantum'] | undefined;
            if (updatedQuantum && plan) setPlan({ ...plan, quantum: updatedQuantum });
        } catch (simulationError) {
            setError(simulationError instanceof Error ? simulationError.message : 'Unable to preview this session.');
        }
    };

    if (!child) return <div className="p-10 text-center">Student not found.</div>;
    if (!goal) return (
        <div className="min-h-screen bg-[var(--color-bg-base)] text-[var(--color-text)] flex items-center justify-center font-sans">
            <div className="text-center p-8 bg-[var(--color-surface)] rounded-[var(--radius-lg)] border border-[var(--color-border)]">
                <AlertCircle size={40} className="mx-auto text-[var(--color-warning)] mb-4" />
                <h2 className="text-xl font-semibold mb-2">No Active Goals</h2>
                <p className="text-[var(--color-text-muted)] mb-6 max-w-sm">
                    {child.name} doesn't have any active IEP goals mapped to their profile. You must define a goal before generating a session plan.
                </p>
                <button onClick={() => navigate(`/app/child/${child.id}`)} className="bg-[var(--color-primary)] text-white px-6 py-3 rounded-full font-semibold">
                    Go to IEP Manager
                </button>
            </div>
        </div>
    );
    return (
        <div className="min-h-screen bg-[var(--color-bg-base)] text-[var(--color-text)] flex flex-col font-sans relative">
            <div className="flex items-center gap-3 px-6 py-6 no-print">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 -ml-2 rounded-full text-[var(--color-text-muted)] hover:bg-[var(--color-secondary)] transition-colors"
                >
                    <ChevronLeft size={24} />
                </button>
                <span className="text-sm font-medium tracking-wide text-[var(--color-text-muted)] uppercase">
                    Session Planning
                </span>
            </div>

            <div className="flex-1 px-6 pb-32 max-w-4xl mx-auto w-full">
                <AnimatePresence mode="wait">

                    {/* Phase 1: Configuration Form */}
                    {!hasStarted && (
                        <motion.div key="config" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                            <h2 className="font-headline text-3xl mb-8">Prepare today’s session.</h2>

                            <div className="space-y-6 mb-10">
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wide mb-3">
                                        <Clock size={16} /> Session Time
                                    </label>
                                    <div className="flex gap-2">
                                        {['5 mins', '15 mins', '30 mins'].map(t => (
                                            <button
                                                key={t}
                                                onClick={() => setDuration(t)}
                                                className={`session-choice ${duration === t ? 'is-selected' : ''}`}
                                            >
                                                {t}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wide mb-3">
                                        <Signal size={16} /> Target Difficulty
                                    </label>
                                    <div className="flex gap-2">
                                        {['Beginner', 'Intermediate'].map(d => (
                                            <button
                                                key={d}
                                                onClick={() => setDifficulty(d)}
                                                className={`session-choice ${difficulty === d ? 'is-selected' : ''}`}
                                            >
                                                {d}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handleGenerate}
                                className="action-primary session-generate-button"
                            >
                                <ClipboardList size={20} />
                                Create session plan
                            </button>
                        </motion.div>
                    )}

                    {/* Phase 2: Loading Map */}
                    {loading && (
                        <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center pt-24 text-[var(--color-primary)]">
                            <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.6, 1, 0.6] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}>
                                <ClipboardList size={48} className="mb-6 opacity-80" strokeWidth={1.5} />
                            </motion.div>
                            <h2 className="font-headline text-2xl text-[var(--color-text)] text-center mb-2">Preparing session plan…</h2>
                            <p className="text-sm text-[var(--color-text-muted)]">Matching the goal and activities for {child.name}</p>
                        </motion.div>
                    )}

                    {/* Phase 3: Error */}
                    {error && (
                        <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center pt-24 text-center">
                            <AlertCircle size={40} className="mb-4 text-[var(--color-danger)] opacity-80" />
                            <p className="mb-6">{error}</p>
                            <button onClick={() => setHasStarted(false)} className="px-6 py-3 rounded-full bg-[var(--color-text)] text-[var(--color-bg-base)] font-medium">Reset</button>
                        </motion.div>
                    )}

                    {/* Phase 4: Output Rendering */}
                    {plan && !loading && !error && (
                        <motion.div key="plan" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                                    <div className="mb-8 print:mb-6">
                                        <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.18em] font-bold text-[var(--color-primary)] mb-3">
                                            <span className="px-2.5 py-1 rounded-full bg-[var(--color-primary)]/10">{duration}</span>
                                            <span className="px-2.5 py-1 rounded-full bg-[var(--color-primary)]/10">{difficulty}</span>
                                            <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700">Goal-aligned</span>
                                </div>
                                        <h1 className="font-headline text-4xl sm:text-5xl leading-tight mb-3">{child.name}'s session blueprint</h1>
                                        <p className="text-[var(--color-text-muted)] max-w-2xl">A calm, goal-focused plan for <strong className="text-[var(--color-text)]">{goal.text.toLowerCase()}</strong>. Follow the sequence, watch for the learner’s signal, and let the next prompt be earned—not assumed.</p>
                                    </div>

                                    <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-6 mb-10">
                                        <div className="rounded-3xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
                                            <ImageCarousel images={relevantVisual ? [relevantVisual.src] : [mirrorImg]} />
                                            <div className="p-5">
                                                <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-primary)] font-bold mb-2">Today’s anchor activity</p>
                                                <h2 className="font-headline text-2xl mb-2">{plan.activities[0]?.name}</h2>
                                                <p className="text-sm text-[var(--color-text-muted)]">{relevantVisual?.label}. Use the visual cue as an invitation, not a demand. Pause, observe, then respond to the learner’s communication.</p>
                                            </div>
                                        </div>
                                        <div className="rounded-3xl bg-[var(--color-primary)] text-white p-6 shadow-lg">
                                            <div className="flex items-center gap-2 text-[var(--color-accent)] mb-4"><ClipboardList size={18} /><span className="text-[10px] uppercase tracking-[0.18em] font-bold">Session guidance</span></div>
                                            <h2 className="font-headline text-2xl mb-5">Why this plan fits {child.name}</h2>
                                            <div className="space-y-4 text-sm">
                                                <p><span className="text-[var(--color-text-muted)] block text-xs uppercase">Recommended approach</span><strong>{plan.strategy}</strong></p>
                                                <p><span className="text-[var(--color-text-muted)] block text-xs uppercase">Progress trajectory</span><strong className="text-[var(--color-success)]">{plan.quantum.trajectory || 'Baseline pending'}</strong></p>
                                                <p><span className="text-[var(--color-text-muted)] block text-xs uppercase">Best next signal</span><strong>Wait for an independent initiation before adding support.</strong></p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid sm:grid-cols-3 gap-3 mb-10">
                                        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"><Heart size={17} className="text-rose-500 mb-3" /><p className="text-[10px] uppercase text-[var(--color-text-muted)]">Lean into</p><p className="font-semibold text-sm">{child.strengths?.[0] || 'Visual cues and predictable routines'}</p></div>
                                        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"><Target size={17} className="text-[var(--color-primary)] mb-3" /><p className="text-[10px] uppercase text-[var(--color-text-muted)]">Target</p><p className="font-semibold text-sm">{goal.text}</p></div>
                                        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"><ListChecks size={17} className="text-amber-500 mb-3" /><p className="text-[10px] uppercase text-[var(--color-text-muted)]">Watch for</p><p className="font-semibold text-sm">{child.challenges?.[0] || 'Signs of fatigue or prompt dependency'}</p></div>
                                    </div>

                                    <div className="mb-10 no-print">
                                        <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-text-muted)] font-bold mb-2">Share or save this session</p>
                                        <ExportButtons plan={plan} />
                                    </div>

                            <div className="space-y-10">
                                <section>
                                    <h3 className="font-headline text-2xl font-semibold mb-6 flex items-center gap-3"><ClipboardList size={20} className="text-[var(--color-accent)]" /> Session sequence</h3>
                                    <div className="space-y-6">
                                        {plan.activities.map((act, i) => (
                                            <div key={i} className="group pb-6 border-b border-[var(--color-border)] last:border-0 relative pl-12">
                                                <div className="absolute left-0 top-0 w-8 h-8 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center font-bold">{i + 1}</div>
                                                <h4 className="font-medium text-lg mb-2">{act.name}</h4>
                                                <p className="text-[var(--color-text-muted)] leading-relaxed">{act.description}</p>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                                <section className="print-break-inside-avoid">
                                    <h3 className="font-headline text-xl font-semibold mb-5 flex items-center gap-3"><CheckCircle2 size={20} /> Observation Checklist</h3>
                                    <ul className="space-y-4">
                                        {plan.vocabulary.map((vocab, i) => (
                                            <li key={i} className="flex items-start gap-4">
                                                <div className="w-5 h-5 mt-0.5 rounded border border-[var(--color-text-muted)] shrink-0 print:border-black" />
                                                <div>
                                                    <span className="font-semibold">{vocab.word}</span>
                                                    <p className="text-sm text-[var(--color-text-muted)] mt-0.5">{vocab.description}</p>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                                <div className="mt-6 pt-6 border-t border-[var(--color-border)] grid grid-cols-2 sm:grid-cols-4 gap-3 no-print">
                                    <div><p className="text-[10px] uppercase text-[var(--color-text-muted)]">Progress trajectory</p><p className="font-semibold">{plan.quantum.trajectory || 'Baseline pending'}</p></div>
                                    <div><p className="text-[10px] uppercase text-[var(--color-text-muted)]">Session quality</p><p className="font-semibold">{plan.quantum.sessionQualityScore ?? 0}/100</p></div>
                                    <div><p className="text-[10px] uppercase text-[var(--color-text-muted)]">Independence</p><p className="font-semibold">{plan.quantum.currentIndependenceRate ?? 0}%</p></div>
                                    <div><p className="text-[10px] uppercase text-[var(--color-text-muted)]">Strategy</p><p className="font-semibold text-xs">{plan.strategy}</p></div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <AnimatePresence>
                {plan && !loading && !error && (
                    <motion.div initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} className="fixed bottom-0 left-0 right-0 p-6 bg-[var(--color-bg-base)]/95 no-print pointer-events-none z-50 flex justify-center">
                        <div className="w-full max-w-4xl mx-auto pointer-events-auto">
                            {simulation && <div className="mb-3 rounded-xl bg-[var(--color-primary)] text-white px-4 py-3 text-xs flex flex-wrap gap-4 shadow-lg">
                                <span className="text-[var(--color-accent)] font-bold uppercase tracking-wider">Latest session trial</span>
                                <span>{simulation.trialsCount} trials</span>
                                <span>{simulation.independentRate}% independent</span>
                                <span>{simulation.avgLatency}s average latency</span>
                            </div>}
                            <div className="flex items-center gap-3">
                            <button onClick={handleRunSimulation} className="px-4 h-14 shrink-0 rounded-2xl bg-[var(--color-primary)] text-white shadow hover:shadow-md transition-all border border-[var(--color-border)] text-xs font-bold">
                                Preview session
                            </button>
                            <button onClick={() => window.print()} className="w-14 h-14 shrink-0 flex items-center justify-center rounded-2xl bg-[var(--color-surface)] shadow hover:shadow-md transition-all border border-[var(--color-border)]">
                                <Printer size={20} />
                            </button>
                            <button onClick={() => navigate(`/app/log/${child.id}`)} className="flex-1 bg-[var(--color-primary)] text-white h-14 rounded-2xl shadow font-semibold text-lg hover:shadow-lg transition-all flex items-center justify-center">
                                Conclude Session
                            </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}


