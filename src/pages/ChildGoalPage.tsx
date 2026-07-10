import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { useChildren } from '@/hooks/useChildren';
import { Sparkles, ArrowLeft, ArrowUpRight, Trash2, Heart, Target, Key } from 'lucide-react';

export function ChildGoalPage() {
    const { childId } = useParams();
    const navigate = useNavigate();
    const { children, deleteChild } = useChildren();

    const child = children.find(c => c.id === childId);
    const goal = child?.goals[0];

    if (!child || !goal) return null;

    const handleDelete = () => {
        if (confirm(`Remove ${child.name}'s profile and data?`)) {
            deleteChild(child.id);
            navigate('/app');
        }
    };

    return (
        <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text)] flex flex-col pt-12 pb-24 px-6 font-sans max-w-4xl mx-auto w-full">
            {/* Top Nav */}
            <div className="flex justify-between items-center mb-8">
                <motion.button
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    onClick={() => navigate('/app')}
                    className="w-10 h-10 rounded-full bg-[var(--color-bg-base)] flex items-center justify-center text-[var(--color-text)] hover:shadow transition-shadow"
                >
                    <ArrowLeft size={20} />
                </motion.button>

                <div className="flex items-center gap-4">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] flex items-center gap-2 border border-[var(--color-border)] bg-[var(--color-bg-base)] px-3 py-1.5 rounded-full">
                        <Key size={14} className="text-[var(--color-primary)]" />
                        Access: <span className="font-mono text-[var(--color-text)] select-all">{child.id}</span>
                    </div>
                    <button
                        onClick={handleDelete}
                        className="text-[var(--color-danger)] p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                    >
                        <Trash2 size={20} />
                    </button>
                </div>
            </div>

            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.5 }}>
                <h1 className="font-headline text-5xl mb-8 text-[var(--color-text)]">{child.name}</h1>

                {/* IEP Profile Mini-Snapshot */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-900/50">
                        <h4 className="text-xs uppercase tracking-wider font-semibold text-blue-600 dark:text-blue-400 mb-2 flex items-center gap-1.5"><Heart size={14} /> Strengths</h4>
                        <p className="text-sm font-medium">{child.strengths?.[0] || 'Visual learner'}</p>
                    </div>
                    <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-xl border border-purple-100 dark:border-purple-900/50">
                        <h4 className="text-xs uppercase tracking-wider font-semibold text-purple-600 dark:text-purple-400 mb-2 flex items-center gap-1.5"><Target size={14} /> Challenges</h4>
                        <p className="text-sm font-medium">{child.challenges?.[0] || 'Short attention span'}</p>
                    </div>
                </div>

                <p className="text-sm font-medium tracking-wide text-[var(--color-text-muted)] uppercase mb-3">Primary Target Goal</p>
                <div className="bg-[var(--color-secondary)] bg-opacity-30 p-5 rounded-[var(--radius-lg)] border border-[var(--color-secondary)]">
                    <p className="text-lg text-[var(--color-text)] leading-relaxed font-serif">
                        "{goal.text}"
                    </p>
                </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }} className="mt-8">
                <button
                    onClick={() => navigate(`/app/prepare/${child.id}?goalId=${goal.id}`)}
                    className="w-full bg-[var(--color-primary)] text-white py-5 px-6 rounded-[var(--radius-lg)] shadow-[var(--shadow-md)] flex items-center justify-between group overflow-hidden relative"
                >
                    <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
                    <span className="font-headline text-xl flex items-center gap-3 relative z-10">
                        <Sparkles size={24} className="animate-pulse text-white" />
                        Intervention Assistant
                    </span>
                    <ArrowUpRight size={24} className="relative z-10 transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </button>
            </motion.div>

            {/* Timeline Nav Shortcut */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-8 flex justify-center">
                <button
                    onClick={() => navigate(`/app/timeline/${child.id}`)}
                    className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)] underline text-sm transition-colors"
                >
                    View Emotional Timeline & History
                </button>
            </motion.div>

        </div>
    );
}
