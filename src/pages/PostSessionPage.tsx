import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Check, Sparkles, Smile, TrendingUp, CircleDot, HandHeart } from 'lucide-react';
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

    if (!child) return null;

    const handleGenerateReport = () => {
        if (!note.trim()) return;
        const goalText = child.goals[0]?.text;
        setParentReport(`Today, ${child.name} worked on ${goalText ? `“${goalText}”` : 'an individual learning goal'}. ${note.trim()}`);
    };

    const handleSave = () => {
        saveNote(child.id, `${rating ? `[${rating}] ` : ''}${note}`);
        setIsSaved(true);

        // Play dopamine exit transition
        setTimeout(() => {
            navigate(`/app/timeline/${child.id}`);
        }, 2500);
    };

    if (isSaved) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                className="min-h-screen flex flex-col items-center justify-center bg-[var(--color-bg-base)] text-[var(--color-success)]"
            >
                <div className="w-16 h-16 rounded-full bg-[var(--color-success)] bg-opacity-20 flex items-center justify-center mb-6">
                    <Check size={32} strokeWidth={3} />
                </div>
                <h1 className="font-headline text-2xl font-semibold mb-2 text-[var(--color-text)]">
                    Today's observation is saved
                </h1>
                <p className="text-[var(--color-text-muted)] text-sm">Amazing work today.</p>
            </motion.div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--color-bg-base)] text-[var(--color-text)] flex flex-col font-sans px-6 pb-24">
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

                {/* AI Parent Report Generator */}
                <AnimatePresence>
                    {note.length > 5 && !parentReport && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                            <button
                                onClick={handleGenerateReport}
                                className="w-full bg-[var(--color-primary)] bg-opacity-10 text-[var(--color-primary)] py-3 px-6 rounded-full font-medium text-sm flex items-center justify-center gap-2 hover:bg-opacity-20 transition-colors border border-[var(--color-primary)] border-opacity-20"
                            >
                                <Sparkles size={16} /> Draft family update
                            </button>
                        </motion.div>
                    )}

                    {parentReport && (
                        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="parent-draft-panel">
                            <Sparkles size={16} className="text-[var(--color-accent)] absolute top-4 right-4" />
                            <p className="text-xs uppercase tracking-wider font-semibold text-[var(--color-primary)] mb-2">Family update draft</p>
                            <p className="text-sm text-[var(--color-text)] leading-relaxed font-medium mb-3">"{parentReport}"</p>
                            <p className="text-xs text-[var(--color-primary)] font-semibold">Review and edit this draft before sharing it with a family.</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            {/* Floating Action */}
            <AnimatePresence>
                {rating && (
                <motion.div initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} className="session-save-bar">
                        <button
                            onClick={handleSave}
                            className="w-full max-w-md pointer-events-auto bg-[var(--color-text)] text-white py-4 px-6 rounded-full shadow-[var(--shadow-md)] font-semibold text-base flex items-center justify-center gap-2"
                        >
                            Save Progress
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
}


