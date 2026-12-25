import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, CalendarClock, Trophy, Activity, Gauge, Clock3, CheckCircle2, CircleDot } from 'lucide-react';
import { useChildren } from '@/hooks/useChildren';
import { useAuth } from '@/context/AuthContext';
import { getEngineChildId, getEngineGoalId, getKramikEngine } from '@/lib/kramikEngine';

export function TimelinePage() {
    const { childId } = useParams();
    const navigate = useNavigate();
    const { children } = useChildren();
    const { role, rawRole } = useAuth();
    const isTherapist = rawRole === 'therapist';

    const engineChildId = childId ? getEngineChildId(childId) : null;
    const engineStudent = engineChildId
        ? getKramikEngine().storage.db.students.find((student) => student.id === engineChildId)
        : undefined;
    const child = children.find(c => c.id === childId) || children.find(c =>
        engineStudent && c.name.toLowerCase() === engineStudent.fullName.split(' ')[0].toLowerCase()
    );
    if (!child) return null;
    const goal = child.goals[0];

    const engine = getKramikEngine();
    const engineGoalId = engineChildId ? getEngineGoalId(child.id, goal.text) : null;
    const telemetry = engineGoalId ? engine.QuantumEngine.evaluateGoal(engineGoalId) : null;
    const sessions = engineChildId
        ? engine.storage.db.sessions.filter((session) => session.studentId === engineChildId).slice().reverse()
        : [];

    return (
        <div className="min-h-screen bg-[var(--color-bg-base)] text-[var(--color-text)] flex flex-col font-sans px-6 pb-24">

            {/* ── Top Bar ── */}
            <div className="flex items-center gap-3 py-6">
                {role === 'teacher' && (
                    <button
                        onClick={() => navigate(`/app/child/${child.id}`)}
                        className="p-2 -ml-2 rounded-full text-[var(--color-text-muted)] hover:bg-[var(--color-secondary)] transition-colors"
                    >
                        <ChevronLeft size={24} />
                    </button>
                )}
                <span className="status-chip">
                    {role === 'parent' ? (isTherapist ? 'Allied Therapist • Clinical Timeline' : 'Family Portal • Learner Journey') : 'Timeline'}
                </span>
            </div>

            <div className="flex-1 max-w-3xl mx-auto w-full">
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                    <h1 className="font-headline text-4xl leading-tight mb-2 text-[var(--color-text)]">
                        {child.name}'s Journey
                    </h1>
                    <p className="text-[var(--color-text-muted)] font-medium mb-6">"{goal.text}"</p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
                    <div className="rounded-xl bg-[var(--color-primary)] text-white p-4"><Gauge size={17} className="text-[var(--color-accent)] mb-2" /><p className="text-[10px] uppercase text-[var(--color-text-muted)]">Trajectory</p><p className="font-semibold text-sm">{telemetry?.trajectory || 'Baseline pending'}</p></div>
                    <div className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-4"><Activity size={17} className="text-[var(--color-success)] mb-2" /><p className="text-[10px] uppercase text-[var(--color-text-muted)]">Independence</p><p className="font-semibold text-sm">{telemetry?.currentIndependenceRate ?? 0}%</p></div>
                    <div className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-4"><Clock3 size={17} className="text-[var(--color-primary)] mb-2" /><p className="text-[10px] uppercase text-[var(--color-text-muted)]">Latency</p><p className="font-semibold text-sm">{telemetry?.latencyMetrics?.mean ?? 0}s</p></div>
                    <div className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-4"><Trophy size={17} className="text-[var(--color-warning)] mb-2" /><p className="text-[10px] uppercase text-[var(--color-text-muted)]">Quality</p><p className="font-semibold text-sm">{telemetry?.sessionQualityScore ?? 0}/100</p></div>
                    </div>

                    <div className="mb-12 surface surface-pad">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                            <h3 className="font-headline text-lg flex items-center gap-2">
                                <Trophy size={18} className="text-[var(--tomato)]" />
                                {isTherapist ? 'Clinical Mastery & Readiness' : 'Overall Progress'}
                            </h3>
                            <span className="status-chip">
                                {telemetry?.currentIndependenceRate ?? 0}% independent · Readiness {telemetry?.masteryReadinessScore ?? 0}/100
                            </span>
                        </div>
                        <div className="w-full h-3.5 rounded-full bg-[var(--beech)] overflow-hidden">
                            <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                    width: `${Math.min(100, Math.max(4, telemetry?.currentIndependenceRate ?? 0))}%`,
                                    background: (telemetry?.currentIndependenceRate ?? 0) >= 80 ? 'var(--teal-ink)' : 'var(--blue)',
                                }}
                            />
                        </div>
                        <p className="text-xs text-[var(--muted)] mt-3 font-bold uppercase tracking-wider">
                            {telemetry?.trajectory || 'Baseline pending'}
                            {isTherapist && telemetry?.slopePerSession !== undefined ? ` · Slope ${telemetry.slopePerSession >= 0 ? '+' : ''}${telemetry.slopePerSession}% / session` : ''}
                            {telemetry?.projectedSessionsToMastery ? ` · Est. ${telemetry.projectedSessionsToMastery} sessions to 80% criterion` : ''}
                        </p>
                    </div>

                    <h3 className="font-headline text-xl mb-6 flex items-center gap-2">
                        <CalendarClock size={20} className="text-[var(--color-text-muted)]" />
                        Recent Sessions
                    </h3>

                    <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-[var(--color-border)] before:to-transparent">
                        {sessions.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-[var(--color-border)] p-8 text-center text-sm text-[var(--color-text-muted)]">No engine sessions have been recorded for this learner yet.</div>
                        ) : sessions.map((session, index) => (
                            <motion.div
                                key={String(session.id)}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
                            >
                                {/* Icon */}
                                <div className="flex items-center justify-center w-10 h-10 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                                    {Array.isArray(session.outcomes) && session.outcomes.length > 0
                                        ? <CheckCircle2 size={18} strokeWidth={2.2} className="text-[var(--teal-ink)]" aria-hidden="true" />
                                        : <CircleDot size={18} strokeWidth={2.2} className="text-[var(--blue)]" aria-hidden="true" />}
                                </div>

                                {/* Card */}
                                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs font-semibold uppercase text-[var(--color-primary)]">
                                            {new Date(String(session.date)).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
                                        </span>
                                        {index === 0 && <span className="text-[10px] bg-[var(--color-success)] text-white px-2 py-0.5 rounded-full font-bold">NEW</span>}
                                    </div>
                                    <p className="text-sm text-[var(--color-text)]">{String(session.educatorObservation || 'Intervention session recorded.')}</p>
                                    <p className="text-[10px] text-[var(--color-text-muted)] mt-2 uppercase tracking-wider">{Array.isArray(session.outcomes) ? session.outcomes.length : 0} trials · {String(session.durationMinutes || 15)} min</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>

        </div>
    );
}


