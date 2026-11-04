import { useNavigate } from 'react-router-dom';
import { useChildren } from '@/hooks/useChildren';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, UserCircle2, Activity, Gauge, PlayCircle } from 'lucide-react';
import { getEngineGoalId, getKramikEngine } from '@/lib/kramikEngine';

export function AssistantHub() {
    const { children } = useChildren();
    const navigate = useNavigate();

    return (
        <div className="py-8 sm:py-10">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="assistant-heading">
                <div><h1>Session planning</h1><p>Build a structured session around each learner’s goals and recent observations.</p></div>
                <button onClick={() => navigate('/app/studio')} className="action-primary"><PlayCircle size={17} /> Open Session Studio</button>
            </motion.div>

            {children.length === 0 ? (
                <div className="text-center py-20 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-lg)]">
                    <UserCircle2 size={48} className="mx-auto text-[var(--color-text-muted)] mb-4 opacity-50" />
                    <p className="text-[var(--color-text-muted)]">No students enrolled yet.</p>
                    <button onClick={() => navigate('/app')} className="mt-4 text-[var(--color-primary)] hover:underline font-semibold">
                        Go to IEP Manager
                    </button>
                </div>
            ) : (
                <div className="grid lg:grid-cols-2 gap-4">
                    <AnimatePresence>
                        {children.map((child, i) => (
                            <motion.div
                                key={child.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                            >
                                <button
                                    onClick={() => navigate(`/app/prepare/${child.id}`)}
                                    className="assistant-learner-row"
                                >
                                    <div className="assistant-learner-avatar">
                                        {child.name.charAt(0)}
                                    </div>

                                    <div className="flex-1">
                                        <h3 className="font-bold text-base text-slate-950 mb-1">{child.name}</h3>
                                        <div className="flex items-center gap-2 text-xs text-slate-500">
                                            <span className="assistant-status-dot"></span>
                                            <span className="truncate max-w-sm">Targeting: {child.goals[0]?.text || "General IEP"}</span>
                                        </div>
                                        {child.goals[0] && (() => {
                                            const telemetry = getKramikEngine().QuantumEngine.evaluateGoal(getEngineGoalId(child.id, child.goals[0].text) || '');
                                            return <div className="flex gap-3 mt-3 text-[10px] font-mono uppercase text-slate-400"><span className="flex items-center gap-1"><Activity size={12} /> {telemetry.currentIndependenceRate ?? 0}% independent</span><span className="flex items-center gap-1"><Gauge size={12} /> {telemetry.trajectory || 'Baseline'}</span></div>;
                                        })()}
                                    </div>

                                    <div className="flex items-center gap-3 shrink-0">
                                        <span className="text-sm font-semibold uppercase tracking-wider text-[var(--color-primary)] opacity-0 group-hover:opacity-100 transition-opacity -translate-x-4 group-hover:translate-x-0 duration-300">
                                            Generate Plan
                                        </span>
                                        <div className="w-10 h-10 rounded-full bg-[var(--color-bg-base)] border border-[var(--color-border)] border-[var(--color-border)] flex items-center justify-center group-hover:bg-[var(--color-primary)] group-hover:border-[var(--color-primary)] transition-colors">
                                            <ArrowRight size={20} className="text-[var(--color-text-muted)] group-hover:text-white transition-colors" />
                                        </div>
                                    </div>
                                </button>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
