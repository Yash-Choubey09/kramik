import { useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Printer, Sparkles, AlertCircle, CheckCircle2, Clock, Signal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChildren } from '@/hooks/useChildren';
import bubbleImg from '@/assets/session_visuals/bubble_pop_visual.png';
import mirrorImg from '@/assets/session_visuals/mirror_mimic_visual.png';
import { ImageCarousel } from '@/components/ImageCarousel';
import { ExportButtons } from '@/components/ExportButtons';


interface SessionPlanResponse {
    isMock?: boolean;
    activities: { name: string; description: string }[];
    vocabulary: { word: string; description: string }[];
}

export function SessionPlanPage() {
    const { childId } = useParams();
    const [searchParams] = useSearchParams();
    const goalId = searchParams.get('goalId');
    const navigate = useNavigate();
    const { children } = useChildren();

    const child = children.find((c) => c.id === childId);
    const goal = (goalId ? child?.goals.find((g) => g.id === goalId) : child?.goals[0]) || null;

    // Configuration Phase
    const [hasStarted, setHasStarted] = useState(false);
    const [duration, setDuration] = useState('15 mins');
    const [difficulty, setDifficulty] = useState('Beginner');

    // Generation Phase
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [plan, setPlan] = useState<SessionPlanResponse | null>(null);

    // --- HACKATHON OFFLINE KNOWLEDGE BASE --- //
    const KNOWLEDGE_BASE: Record<string, SessionPlanResponse[]> = {
        'Improve joint attention': [
            { activities: [{ name: 'Bubble Pop Focus', description: 'Blow bubbles and have the child pop them while making eye contact with you before each pop.' }], vocabulary: [{ word: 'Pop', description: 'To break the bubble.' }, { word: 'Look', description: 'Looking at my face.' }] },
            { activities: [{ name: 'Mirror Mimic', description: 'Sit face-to-face with a mirror and take turns copying funny faces.' }], vocabulary: [{ word: 'Face', description: 'Where our eyes and mouth are.' }, { word: 'Same', description: 'Doing what I do.' }] },
            { activities: [{ name: 'Pass the Texture Ball', description: 'Roll a spiked ball back and forth, requiring eye contact before rolling it back.' }], vocabulary: [{ word: 'Roll', description: 'Pushing the ball to you.' }, { word: 'Catch', description: 'Grabbing the ball.' }] }
        ],
        'default': [
            { activities: [{ name: 'Structured Sorting', description: 'Sort colored blocks into matching bins to build focused task completion.' }, { name: 'Sensory Sand Hunt', description: 'Hide plastic letters in kinetic sand for tactile engagement.' }], vocabulary: [{ word: 'Find', description: 'Looking for a hidden toy.' }, { word: 'Sort', description: 'Putting same things together.' }, { word: 'Finished', description: 'All done with the game!' }] },
            { activities: [{ name: 'Rhythm Follow', description: 'Tap a simple drum sequence and have the child echo it back.' }, { name: 'Emotion Card Match', description: 'Match faces with emotions using physical flashcards.' }], vocabulary: [{ word: 'Tap', description: 'Hitting the drum.' }, { word: 'Listen', description: 'Using our ears.' }, { word: 'Happy', description: 'A big smiling face.' }] },
            { activities: [{ name: 'Obstacle Course Mini', description: 'Set up 3 pillows to step over and a tunnel to crawl through.' }, { name: 'Building Tower', description: 'Stack 10 blocks as high as possible before knocking them down.' }], vocabulary: [{ word: 'Over', description: 'Stepping high.' }, { word: 'Up', description: 'Putting things on top.' }, { word: 'Crash', description: 'Falling down fast!' }] }
        ]
    };

    const handleGenerate = () => {
        if (!child || !goal) return;
        setHasStarted(true);
        setLoading(true);
        setError(null);

        // Fake AI deliberation delay
        setTimeout(() => {
            // Check if goal text matches our specific KB, otherwise use default
            const isAttention = goal.text.toLowerCase().includes('attention');
            const pool = isAttention ? KNOWLEDGE_BASE['Improve joint attention'] : KNOWLEDGE_BASE['default'];

            // Randomly select one of the 3 templates so it looks different every time
            const randomTemplate = pool[Math.floor(Math.random() * pool.length)];

            setPlan({
                isMock: true,
                activities: randomTemplate.activities.map(a => ({ ...a, description: a.description.replace('{child}', child.name) })),
                vocabulary: randomTemplate.vocabulary
            });
            setLoading(false);
        }, 1200); // 1.2s delay feels psychological like AI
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
                    Session Assistant
                </span>
            </div>

            <div className="flex-1 px-6 pb-32 max-w-4xl mx-auto w-full">
                <AnimatePresence mode="wait">

                    {/* Phase 1: Configuration Form */}
                    {!hasStarted && (
                        <motion.div key="config" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                            <h2 className="font-headline text-3xl mb-8">Let's refine today's session.</h2>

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
                                                className={`flex-1 py-3 rounded-xl border ${duration === t ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-sm' : 'bg-[var(--color-surface)] border-[var(--color-border)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:bg-opacity-5'} transition-all`}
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
                                                className={`flex-1 py-3 rounded-xl border ${difficulty === d ? 'bg-[var(--color-text)] text-[var(--color-bg-base)] border-[var(--color-text)]' : 'bg-[var(--color-surface)] border-[var(--color-border)] hover:border-[var(--color-text)]'} transition-all`}
                                            >
                                                {d}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handleGenerate}
                                className="w-full bg-[var(--color-text)] text-[var(--color-bg-base)] py-5 px-6 rounded-2xl font-headline text-xl shadow-[var(--shadow-md)] flex justify-center items-center gap-3 hover:opacity-90 transition-opacity"
                            >
                                <Sparkles size={24} />
                                Curate Lesson Plan
                            </button>
                        </motion.div>
                    )}

                    {/* Phase 2: Loading Map */}
                    {loading && (
                        <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center pt-24 text-[var(--color-primary)]">
                            <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.6, 1, 0.6] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}>
                                <Sparkles size={48} className="mb-6 opacity-80" strokeWidth={1.5} />
                            </motion.div>
                            <h2 className="font-headline text-2xl text-[var(--color-text)] text-center mb-2">Architecting session...</h2>
                            <p className="text-sm text-[var(--color-text-muted)]">Aligning constraints for {child.name}</p>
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
                            <div className="mb-10 print:mb-6">
                                <h1 className="font-headline text-4xl leading-tight mb-4">{child.name}'s Blueprint</h1>
                                <div className="flex gap-4 text-xs font-semibold text-[var(--color-primary)] uppercase tracking-wider mb-6">
                                    <span className="bg-[var(--color-primary)] bg-opacity-10 dark:bg-opacity-20 px-3 py-1 rounded">{duration}</span>
                                    <span className="bg-[var(--color-primary)] bg-opacity-10 dark:bg-opacity-20 px-3 py-1 rounded">{difficulty}</span>
                                </div>
                                <p className="text-[var(--color-text-muted)] border-l-2 border-[var(--color-primary)] pl-4 py-1 italic">
                                    <ImageCarousel images={[bubbleImg, mirrorImg]} />
                                    <ExportButtons plan={plan} />
                                    Focus: {goal.text}
                                </p>
                            </div>

                            <div className="space-y-10">
                                <section>
                                    <h3 className="font-headline text-xl font-semibold mb-6 flex items-center gap-3"><Sparkles size={20} /> Directed Activities</h3>
                                    <div className="space-y-6">
                                        {plan.activities.map((act, i) => (
                                            <div key={i} className="group pb-6 border-b border-[var(--color-border)] last:border-0 relative">
                                                <h4 className="font-medium text-lg mb-2">Activity {i + 1}: {act.name}</h4>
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
                                {plan.isMock && <div className="text-xs text-[var(--color-primary)] font-semibold italic opacity-80 no-print pt-6 border-t border-[var(--color-border)]">* Showing localized smart-template to ensure zero-latency.</div>}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <AnimatePresence>
                {plan && !loading && !error && (
                    <motion.div initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[var(--color-bg-base)] via-[var(--color-bg-base)] to-transparent no-print pointer-events-none z-50 flex justify-center">
                        <div className="w-full max-w-4xl mx-auto flex items-center gap-4 pointer-events-auto">
                            <button onClick={() => window.print()} className="w-14 h-14 shrink-0 flex items-center justify-center rounded-2xl bg-[var(--color-surface)] shadow hover:shadow-md transition-all border border-[var(--color-border)]">
                                <Printer size={20} />
                            </button>
                            <button onClick={() => navigate(`/app/log/${child.id}`)} className="flex-1 bg-[var(--color-primary)] text-white h-14 rounded-2xl shadow font-semibold text-lg hover:shadow-lg transition-all flex items-center justify-center">
                                Conclude Session
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
