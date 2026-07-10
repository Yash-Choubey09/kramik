import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Check, Sparkles } from 'lucide-react';
import { useChildren } from '@/hooks/useChildren';

export function PostSessionPage() {
    const { childId } = useParams();
    const navigate = useNavigate();
    const { children } = useChildren();
    const child = children.find(c => c.id === childId);

    const [note, setNote] = useState('');
    const [rating, setRating] = useState<'joyful' | 'growth' | 'neutral' | 'struggle' | null>(null);

    const [loadingReport, setLoadingReport] = useState(false);
    const [parentReport, setParentReport] = useState('');

    const [isSaved, setIsSaved] = useState(false);

    if (!child) return null;

    const handleGenerateReport = () => {
        if (!note) return;
        setLoadingReport(true);

        const parentTemplates = {
            joyful: [
                `We had a wonderful, highly focused session with ${child.name} today! They showed tremendous joy in participating and engaged beautifully with the activities. We are so proud of their happiness and effort! 🌟`,
                `What a fantastic day for ${child.name}! They were full of smiles and tackled today's goals with incredible enthusiasm. The positive energy is really translating into progress.`,
                `${child.name} brought such wonderful energy to the classroom today. They completed their activities with a big smile and showed great willingness to try new things!`
            ],
            growth: [
                `Today was a huge breakthrough for ${child.name}! They conquered a task that was previously difficult, showing incredible resilience and determination. We are thrilled with this milestone! 🚀`,
                `We saw an amazing leap in ${child.name}'s progress today. They pushed through a challenging moment and achieved their goal independently. So proud of this growth!`,
                `${child.name} had a "lightbulb" moment today! They successfully generalized their goal into our play activity without needing any extra prompting. Fantastic work!`
            ],
            neutral: [
                `${child.name} had a solid, steady session today. They are steadily building their foundational skills and maintaining good focus. Slow and steady wins the race! 🌱`,
                `We practiced our core routines today, and ${child.name} showed good consistency. They are becoming much more comfortable with the current learning objectives.`,
                `${child.name} worked hard today on maintaining their skills. They required a little bit of prompting but responded very well to guidance.`
            ],
            struggle: [
                `Today was a bit of a challenging day, but ${child.name} showed great bravery in pushing through it. We are adjusting our approach to ensure they feel more comfortable and supported next time. ❤️`,
                `${child.name} needed some extra support and patience today, which is completely okay! We focused on emotional regulation and making sure they felt safe and understood.`,
                `We took things a bit slower with ${child.name} today to match their energy levels. They did a great job communicating their boundaries, and we're proud of them for trying.`
            ]
        };

        // Fake AI deliberation delay
        setTimeout(() => {
            const selectedTemplates = parentTemplates[rating || 'neutral'];
            const randomReport = selectedTemplates[Math.floor(Math.random() * selectedTemplates.length)];

            setParentReport(randomReport);
            setLoadingReport(false);
        }, 1500);
    };

    const handleSave = () => {
        setIsSaved(true);
        // Pretend to update timeline...
        // In a real app we'd save this to localstorage history here.

        // Play dopamine exit transition
        setTimeout(() => {
            navigate(`/timeline/${child.id}`);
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
                    Today's Progress Saved 🌿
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
                <h1 className="font-headline text-3xl font-semibold mb-8 text-[var(--color-text)]">
                    How did it go?
                </h1>

                {/* Emotion Selector */}
                <div className="flex justify-between items-center mb-10 bg-[var(--color-surface)] p-2 rounded-full border border-[var(--color-border)] shadow-sm">
                    {[
                        { id: 'joyful', emoji: '😊', label: 'Joyful' },
                        { id: 'growth', emoji: '🌼', label: 'Breakthrough' },
                        { id: 'neutral', emoji: '🌱', label: 'Growing' },
                        { id: 'struggle', emoji: '😐', label: 'Challenging' }
                    ].map(r => (
                        <button
                            key={r.id}
                            onClick={() => setRating(r.id as any)}
                            className={`flex-1 flex flex-col items-center gap-1 p-2 rounded-full transition-all ${rating === r.id ? 'bg-[var(--color-secondary)] scale-110 shadow-sm' : 'opacity-60 hover:opacity-100 hover:bg-gray-50'}`}
                        >
                            <span className="text-3xl filter saturate-150">{r.emoji}</span>
                        </button>
                    ))}
                </div>

                {/* Quick Note */}
                <div className="mb-8">
                    <label className="block text-[var(--color-text-muted)] text-sm font-medium mb-3">
                        Internal Note
                    </label>
                    <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Aarav maintained great eye contact while..."
                        className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-lg)] p-4 text-base focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent resize-none h-32 shadow-sm transition-shadow"
                    />
                </div>

                {/* AI Parent Report Generator */}
                <AnimatePresence>
                    {note.length > 5 && !parentReport && !loadingReport && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                            <button
                                onClick={handleGenerateReport}
                                className="w-full bg-[var(--color-primary)] bg-opacity-10 text-[var(--color-primary)] py-3 px-6 rounded-full font-medium text-sm flex items-center justify-center gap-2 hover:bg-opacity-20 transition-colors border border-[var(--color-primary)] border-opacity-20"
                            >
                                <Sparkles size={16} /> Draft Parent Note
                            </button>
                        </motion.div>
                    )}

                    {loadingReport && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center py-6 text-[var(--color-primary)]">
                            <Sparkles size={24} className="animate-pulse" />
                        </motion.div>
                    )}

                    {parentReport && !loadingReport && (
                        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="bg-gradient-to-br from-purple-50 to-pink-50 p-5 rounded-[var(--radius-lg)] border border-purple-100 relative mt-6">
                            <Sparkles size={16} className="text-purple-400 absolute top-4 right-4" />
                            <p className="text-xs uppercase tracking-wider font-semibold text-purple-600 mb-2">Message for Parents</p>
                            <p className="text-sm text-gray-800 leading-relaxed font-medium mb-3">"{parentReport}"</p>
                            <p className="text-xs text-[var(--color-primary)] font-semibold italic opacity-80">* Showing zero-latency curated smart-template based on your selection.</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            {/* Floating Action */}
            <AnimatePresence>
                {rating && (
                    <motion.div initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[var(--color-bg-base)] via-[var(--color-bg-base)] to-transparent pointer-events-none z-50 flex justify-center">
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
