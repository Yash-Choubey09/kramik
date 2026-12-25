import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Check, FileText, Smile, TrendingUp, CircleDot, HandHeart } from 'lucide-react';
import { useChildren } from '@/hooks/useChildren';
import { useLogs } from '@/hooks/useLogs';

export function PostSessionPage() {
    const { childId } = useParams();
    const navigate = useNavigate();
    const { children } = useChildren();
    const { saveNote } = useLogs();
    const child = children.find(c => c.id === childId);

    const [note, setNote] = useState('');
    const [rating, setRating] = useState<'joyful' | 'growth' | 'neutral' | 'struggle' | null>(null);
    const [parentReport, setParentReport] = useState('');
    const [isSaved, setIsSaved] = useState(false);
    const redirectTimerRef = useRef<number | null>(null);

    useEffect(() => () => {
        if (redirectTimerRef.current !== null) {
            window.clearTimeout(redirectTimerRef.current);
        }
    }, []);

    if (!child) {
        return (
            <div className="py-16 text-center space-y-3">
                <h1 className="font-headline text-2xl font-bold text-[var(--ink)]">Learner not found</h1>
                <p className="text-sm text-[var(--muted)]">Select a learner from your caseload to log an observation.</p>
                <button type="button" onClick={() => navigate('/app')} className="action-primary">
                    Back to Dashboard
                </button>
            </div>
        );
    }

    const canSave = Boolean(rating || note.trim());

    const handleGenerateReport = () => {
        if (!note.trim()) return;
        const goalText = child.goals[0]?.text;
        setParentReport(`Today, ${child.name} worked on ${goalText ? `“${goalText}”` : 'an individual learning goal'}. ${note.trim()}`);
    };

    const handleSave = () => {
        if (!canSave) return;
        saveNote(child.id, `${rating ? `[${rating}] ` : ''}${note.trim()}`);
        setIsSaved(true);

        redirectTimerRef.current = window.setTimeout(() => {
            navigate(`/app/timeline/${child.id}`);
        }, 1600);
    };

    if (isSaved) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-24 flex flex-col items-center justify-center text-[var(--color-success)]"
            >
                <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mb-6">
                    <Check size={32} strokeWidth={3} />
                </div>
                <h1 className="font-headline text-2xl font-semibold mb-2 text-[var(--color-text)]">
                    Today’s observation is saved
                </h1>
                <p className="text-[var(--color-text-muted)] text-sm">Opening {child.name}’s timeline…</p>
            </motion.div>
        );
    }

    return (
        <div className="pb-28 px-2 sm:px-6">
            {/* ── Top Bar ── */}
            <div className="flex items-center gap-3 py-6">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 -ml-2 rounded-full text-[var(--color-text-muted)] hover:bg-[var(--color-secondary)] transition-colors"
                >
                    <ChevronLeft size={24} />
                </button>
                <span className="text-sm font-medium tracking-wide text-[var(--color-text-muted)] uppercase">
                    Wrap Up
                </span>
            </div>

            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex-1 max-w-3xl mx-auto w-full">
                    <h1 className="font-headline text-3xl font-semibold mb-2 text-[var(--color-text)]">
                    Record an observation
                </h1>
                <p className="mb-7 text-sm text-[var(--color-text-muted)]">Note what you saw so the next session can build on it.</p>

                {/* Emotion Selector */}
                <div className="session-rating-list" role="group" aria-label="How the session felt">
                    {[
                        { id: 'joyful', Icon: Smile, label: 'Went smoothly' },
                        { id: 'growth', Icon: TrendingUp, label: 'New skill' },
                        { id: 'neutral', Icon: CircleDot, label: 'Steady practice' },
                        { id: 'struggle', Icon: HandHeart, label: 'Needed support' }
                    ].map(r => (
                        <button
                            key={r.id}
                            onClick={() => setRating(r.id as any)}
                            type="button"
                            aria-pressed={rating === r.id}
                            className={`session-rating-button ${rating === r.id ? 'is-selected' : ''}`}
                        >
                            <r.Icon size={17} aria-hidden="true" /><span>{r.label}</span>
                        </button>
                    ))}
                </div>

                {/* Quick Note */}
                <div className="mb-8">
                    <label className="block text-[var(--color-text-muted)] text-sm font-medium mb-3">
                        Session observation
                    </label>
                    <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="What did the learner try? What support did they use? What happened next?"
                        className="session-observation-input"
                    />
                </div>

                {/* Family update draft */}
                <AnimatePresence>
                    {note.length > 5 && !parentReport && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                            <button
                                type="button"
                                onClick={handleGenerateReport}
                                className="w-full bg-[var(--blue)]/10 text-[var(--blue)] py-3 px-6 rounded-full font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[var(--blue)]/15 transition-colors border border-[var(--blue)]/25 cursor-pointer"
                            >
                                <FileText size={16} /> Draft family update
                            </button>
                        </motion.div>
                    )}

                    {parentReport && (
                        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="parent-draft-panel">
                            <FileText size={16} className="text-[var(--color-accent)] absolute top-4 right-4" />
                            <p className="text-xs uppercase tracking-wider font-semibold text-[var(--color-primary)] mb-2">Family update draft</p>
                            <p className="text-sm text-[var(--color-text)] leading-relaxed font-medium mb-3">"{parentReport}"</p>
                            <p className="text-xs text-[var(--color-primary)] font-semibold">Review and edit this draft before sharing it with a family.</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            {/* Floating Action */}
            <AnimatePresence>
                {canSave && (
                <motion.div initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} className="session-save-bar">
                        <button
                            type="button"
                            onClick={handleSave}
                            className="w-full max-w-md pointer-events-auto bg-[var(--blue)] text-[var(--cream)] py-4 px-6 rounded-full shadow-lg font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
                        >
                            Save Observation
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
}


