import { useState, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { MessageSquare, Check, ChevronLeft, ArrowRight } from 'lucide-react';
import { useChildren } from '@/hooks/useChildren';
import { useLogs } from '@/hooks/useLogs';
import { GoalRatingCard } from '@/components/GoalRatingCard';
import { ProgressTrail } from '@/components/ProgressTrail';
import { useNavigate } from 'react-router-dom';
import type { Child, Rating } from '@/types';

export function DailyLogPage() {
    const { children } = useChildren();
    const { getTodayLog, saveRating, saveNote } = useLogs();
    const [selectedChild, setSelectedChild] = useState<Child | null>(null);
    const [noteValue, setNoteValue] = useState('');
    const [showSaved, setShowSaved] = useState(false);
    const reducedMotion = useReducedMotion();
    const navigate = useNavigate();

    // Get today's log for the selected child
    const todayLog = selectedChild ? getTodayLog(selectedChild.id) : undefined;

    // Calculate progress
    const progress = useMemo(() => {
        if (!selectedChild) return 0;
        const totalGoals = selectedChild.goals.length;
        if (totalGoals === 0) return 0;
        const ratedGoals = todayLog?.ratings.length ?? 0;
        return ratedGoals / totalGoals;
    }, [selectedChild, todayLog]);

    // Check if child has been logged today (for child picker badges)
    const getChildLogStatus = (childId: string, goalCount: number) => {
        const log = getTodayLog(childId);
        if (!log || log.ratings.length === 0) return 'none';
        if (log.ratings.length >= goalCount) return 'complete';
        return 'partial';
    };

    const handleSelectChild = (child: Child) => {
        setSelectedChild(child);
        const log = getTodayLog(child.id);
        setNoteValue(log?.note ?? '');
        setShowSaved(false);
    };

    const handleRate = (goalId: string, rating: Rating) => {
        if (!selectedChild) return;
        saveRating(selectedChild.id, goalId, rating);

        // Check if all goals are now rated — show saved indicator
        const currentRatedCount = (todayLog?.ratings.length ?? 0);
        const goalAlreadyRated = todayLog?.ratings.some((r) => r.goalId === goalId);
        const willBeFullyRated =
            (goalAlreadyRated ? currentRatedCount : currentRatedCount + 1) >=
            selectedChild.goals.length;

        if (willBeFullyRated) {
            setShowSaved(true);
        }
    };

    const handleNoteBlur = () => {
        if (!selectedChild) return;
        saveNote(selectedChild.id, noteValue);
    };

    const handleBack = () => {
        setSelectedChild(null);
        setNoteValue('');
        setShowSaved(false);
    };

    // ── Child Picker View ──
    if (!selectedChild) {
        return (
            <div>
                <h2 className="font-headline text-2xl font-semibold text-[var(--color-primary)] mb-1">
                    Daily observations
                </h2>
                <p className="text-sm text-[var(--color-text-muted)] mb-5">
                    Choose a learner to record today's goal observations.
                </p>

                {children.length === 0 ? (
                    <div className="text-center py-12 text-[var(--color-text-muted)]">
                        <p className="text-sm">No learner profiles yet.</p>
                        <p className="text-sm">Add a learner profile before recording observations.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-3">
                        {children.map((child) => {
                            const status = getChildLogStatus(child.id, child.goals.length);
                            return (
                                <motion.button
                                    key={child.id}
                                    whileTap={reducedMotion ? {} : { scale: 0.97 }}
                                    onClick={() => handleSelectChild(child)}
                                    className="relative bg-[var(--color-surface)] border border-[var(--color-border)]
                    rounded-[var(--radius)] p-4 text-left shadow-sm
                    hover:border-[var(--color-primary)] hover:shadow-md
                    transition-all duration-150
                    focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                                >
                                    <span className="font-headline text-lg font-semibold text-[var(--color-text)] block">
                                        {child.name}
                                    </span>
                                    {child.age && (
                                        <span className="font-mono text-xs text-[var(--color-text-muted)] mt-0.5 block">
                                            Age {child.age}
                                        </span>
                                    )}
                                    <span className="text-xs text-[var(--color-text-muted)] mt-1 block">
                                        {child.goals.length} goal{child.goals.length !== 1 ? 's' : ''}
                                    </span>

                                    {/* Log status badge */}
                                    {status !== 'none' && (
                                        <span
                                            className={`absolute top-3 right-3 w-2.5 h-2.5 rounded-full ${status === 'complete'
                                                ? 'bg-[var(--color-success)]'
                                                : 'bg-[var(--color-emerging)]'
                                                }`}
                                            aria-label={
                                                status === 'complete'
                                                    ? 'All goals logged today'
                                                    : 'Some goals logged today'
                                            }
                                        />
                                    )}
                                </motion.button>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    }

    // ── Logging View ──
    const getRatingForGoal = (goalId: string) =>
        todayLog?.ratings.find((r) => r.goalId === goalId)?.rating;

    return (
        <div>
            {/* Header with back button */}
            <div className="flex items-center gap-2 mb-1">
                <button
                    onClick={handleBack}
                    className="p-1 -ml-1 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text)]
            hover:bg-[var(--color-border)] transition-colors
            focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                    aria-label="Back to child selection"
                >
                    <ChevronLeft size={20} />
                </button>
                <h2 className="font-headline text-xl font-semibold text-[var(--color-primary)]">
                    {selectedChild.name}
                </h2>
                {selectedChild.age && (
                    <span className="font-mono text-xs text-[var(--color-text-muted)] mt-0.5">
                        Age {selectedChild.age}
                    </span>
                )}
            </div>

            {/* Timestamp */}
            <p className="font-mono text-xs text-[var(--color-text-muted)] mb-4 ml-7">
                {new Date().toLocaleDateString('en-IN', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                })}
            </p>

            {/* Progress Trail */}
            <div className="mb-5">
                <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-[var(--color-text-muted)]">
                        Progress
                    </span>
                    <span className="font-mono text-xs text-[var(--color-text-muted)]">
                        {todayLog?.ratings.length ?? 0}/{selectedChild.goals.length}
                    </span>
                </div>
                <ProgressTrail progress={progress} />
            </div>

            {/* Goal rating cards */}
            <div className="space-y-3 mb-4">
                <AnimatePresence mode="popLayout">
                    {selectedChild.goals.map((goal) => (
                        <GoalRatingCard
                            key={goal.id}
                            goalText={goal.text}
                            currentRating={getRatingForGoal(goal.id)}
                            onRate={(rating) => handleRate(goal.id, rating)}
                        />
                    ))}
                </AnimatePresence>
            </div>

            {/* Optional note */}
            <div className="bg-[var(--color-surface)] rounded-[var(--radius)] border border-[var(--color-border)] p-3 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                    <MessageSquare size={14} className="text-[var(--color-text-muted)]" />
                    <label
                        htmlFor="session-note"
                        className="text-xs font-medium text-[var(--color-text-muted)]"
                    >
                        Note (optional)
                    </label>
                </div>
                <input
                    id="session-note"
                    type="text"
                    placeholder="Quick observation…"
                    value={noteValue}
                    onChange={(e) => setNoteValue(e.target.value)}
                    onBlur={handleNoteBlur}
                    className="w-full bg-transparent text-sm text-[var(--color-text)]
            placeholder:text-[var(--color-text-muted)] placeholder:opacity-50
            border-none outline-none"
                />
            </div>

            {/* Saved confirmation and Progress Link */}
            <AnimatePresence>
                {showSaved && (
                    <motion.div
                        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="mt-4 p-4 rounded-[var(--radius)]
              bg-[var(--color-success)] bg-opacity-10"
                        style={{ backgroundColor: 'rgba(127, 163, 122, 0.12)' }}
                    >
                        <div className="flex items-center gap-2 text-[var(--color-success)] mb-3">
                            <Check size={18} strokeWidth={2.5} />
                            <span className="text-sm font-semibold">Today's progress saved</span>
                        </div>
                        <button
                            onClick={() => navigate(`/app/progress/${selectedChild.id}`)}
                            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg
                bg-[var(--color-surface)] text-[var(--color-primary)] font-medium text-sm
                shadow-sm border border-[var(--color-border)] hover:border-[var(--color-primary)]
                transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                        >
                            View progress
                            <ArrowRight size={16} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Bottom spacer for nav bar */}
            <div className="h-4" />
        </div>
    );
}
