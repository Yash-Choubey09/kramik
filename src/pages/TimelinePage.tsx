import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, CalendarClock, Trophy } from 'lucide-react';
import { useChildren } from '@/hooks/useChildren';
import { useAuth } from '@/context/AuthContext';

export function TimelinePage() {
    const { childId } = useParams();
    const navigate = useNavigate();
    const { children } = useChildren();
    const { role } = useAuth();

    const child = children.find(c => c.id === childId);
    if (!child) return null;
    const goal = child.goals[0];

    // Mocking 10 days of past timeline history for the wow effect
    const history = Array.from({ length: 5 }).map((_, i) => ({
        id: i,
        date: new Date(Date.now() - (i + (i === 0 ? 0 : 1)) * 86400000).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' }),
        emotion: ['🌼', '🌱', '😊', '😐', '🌱'][i],
        note: [
            "Followed instructions perfectly today.",
            "Got slightly distracted but recovered well.",
            "Really enjoyed the mirror play.",
            "Reluctant today, we paused early.",
            "Great eye contact during bubble time."
        ][i]
    }));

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
                <span className="text-sm font-medium tracking-wide text-[var(--color-text-muted)] uppercase">
                    {role === 'parent' ? 'Parent Portal • Timeline' : 'Timeline'}
                </span>
            </div>

            <div className="flex-1 max-w-3xl mx-auto w-full">
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                    <h1 className="font-headline text-4xl leading-tight mb-2 text-[var(--color-text)]">
                        {child.name}'s Journey
                    </h1>
                    <p className="text-[var(--color-text-muted)] font-medium mb-10">"{goal.text}"</p>

                    <div className="mb-12">
                        <h3 className="font-headline text-lg mb-3 flex items-center gap-2">
                            <Trophy size={18} className="text-[var(--color-warning)]" />
                            Overall Progress
                        </h3>
                        <div className="flex items-center gap-1.5 h-3">
                            <div className="flex-1 bg-[var(--color-success)] h-full rounded-full opacity-100" />
                            <div className="flex-1 bg-[var(--color-success)] h-full rounded-full opacity-100" />
                            <div className="flex-1 bg-[var(--color-success)] h-full rounded-full opacity-40 mx-1" />
                            <div className="flex-1 bg-[var(--color-border)] h-full rounded-full" />
                            <div className="flex-1 bg-[var(--color-border)] h-full rounded-full" />
                        </div>
                        <p className="text-xs text-[var(--color-text-muted)] mt-2 font-medium uppercase tracking-wider">Growing Phase</p>
                    </div>

                    <h3 className="font-headline text-xl mb-6 flex items-center gap-2">
                        <CalendarClock size={20} className="text-[var(--color-text-muted)]" />
                        Recent Sessions
                    </h3>

                    <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-[var(--color-border)] before:to-transparent">
                        {history.map((item, index) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
                            >
                                {/* Icon */}
                                <div className="flex items-center justify-center w-10 h-10 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 text-xl">
                                    {item.emotion}
                                </div>

                                {/* Card */}
                                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs font-semibold uppercase text-[var(--color-primary)]">
                                            {item.date}
                                        </span>
                                        {index === 0 && <span className="text-[10px] bg-[var(--color-success)] text-white px-2 py-0.5 rounded-full font-bold">NEW</span>}
                                    </div>
                                    <p className="text-sm text-[var(--color-text)]">
                                        {item.note}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>

        </div>
    );
}
