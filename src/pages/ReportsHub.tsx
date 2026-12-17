import { useNavigate } from 'react-router-dom';
import { useChildren } from '@/hooks/useChildren';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, ArrowRight, UserCircle2, Gauge, Activity, AlertTriangle, NotebookPen, TrendingUp } from 'lucide-react';
import { getEngineGoalId, getKramikEngine } from '@/lib/kramikEngine';

export function ReportsHub() {
    const { children } = useChildren();
    const navigate = useNavigate();

    return (
        <div className="py-4 sm:py-6">
            <header className="page-heading">
                <div>
                    <h1>Progress &amp; reports</h1>
                    <p>Review live Quantum Engine telemetry, mastery readiness, and printable IEP reports for every learner.</p>
                </div>
            </header>

            {children.length === 0 ? (
                <div className="empty-state">
                    <UserCircle2 size={44} className="mx-auto mb-3 opacity-60" />
                    <h2>No learners enrolled yet</h2>
                    <p>Add a learner profile in Learners to begin tracking progress and generating Quantum reports.</p>
                    <button type="button" onClick={() => navigate('/app/students')} className="action-primary">
                        Go to Learners
                    </button>
                </div>
            ) : (
                <div className="grid gap-4 max-w-4xl">
                    <AnimatePresence>
                        {children.map((child, i) => {
                            const goalId = child.goals[0] ? getEngineGoalId(child.id, child.goals[0].text) : null;
                            const telemetry = goalId ? getKramikEngine().QuantumEngine.evaluateGoal(goalId) : null;
                            const flags = telemetry?.indicators?.filter((item) => item.requiresReview).length ?? 0;

                            return (
                                <motion.div
                                    key={child.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.04 }}
                                    className="surface surface-pad flex flex-wrap items-center justify-between gap-4"
                                >
                                    <div className="flex items-start gap-4 min-w-0 flex-1">
                                        <div className="avatar">{child.name.slice(0, 2).toUpperCase()}</div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="text-lg font-extrabold">{child.name}</h3>
                                                {telemetry?.confidenceBand && (
                                                    <span className="status-chip">{telemetry.confidenceBand} confidence</span>
                                                )}
                                            </div>
                                            <p className="text-sm text-[var(--muted)] truncate mt-0.5">
                                                {child.goals[0]?.text || 'No active goals'}
                                            </p>
                                            {telemetry && (
                                                <div className="flex flex-wrap gap-3 mt-3 text-xs font-bold">
                                                    <span className="status-chip"><Activity size={13} /> {telemetry.currentIndependenceRate ?? 0}% independent</span>
                                                    <span className="status-chip"><TrendingUp size={13} /> Readiness: {telemetry.masteryReadinessScore ?? 0}/100</span>
                                                    <span className="status-chip"><Gauge size={13} /> {telemetry.trajectory || 'Baseline'}</span>
                                                    {flags > 0 && (
                                                        <span className="status-chip status-chip-warm"><AlertTriangle size={13} /> {flags} review flag{flags > 1 ? 's' : ''}</span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => navigate(`/app/log/${child.id}`)}
                                            className="action-secondary"
                                            style={{ minHeight: '40px', padding: '8px 14px', fontSize: '0.84rem' }}
                                        >
                                            <NotebookPen size={14} /> Log observation
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => navigate(`/app/progress/${child.id}`)}
                                            className="action-primary"
                                            style={{ minHeight: '40px', padding: '8px 16px', fontSize: '0.84rem' }}
                                        >
                                            <LineChart size={14} /> Quantum report <ArrowRight size={14} />
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
