import { useNavigate } from 'react-router-dom';
import { useChildren } from '@/hooks/useChildren';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, UserCircle2 } from 'lucide-react';

export function AssistantHub() {
    const { children } = useChildren();
    const navigate = useNavigate();

    return (
        <div className="py-6 sm:py-10 px-4 sm:px-0">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-12 text-center">
                <div className="mx-auto bg-[var(--color-primary)] text-white w-16 h-16 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-[var(--color-primary)]/20 shadow-[0_0_40px_rgba(var(--color-primary-rgb),0.4)] relative">
                    <div className="absolute inset-0 bg-white/20 rounded-full animate-ping opacity-75"></div>
                    <Sparkles size={32} className="relative z-10" />
                </div>
                <h1 className="font-headline text-3xl sm:text-4xl leading-tight text-[var(--color-text)] mb-3">AI Intervention Assistant</h1>
                <p className="text-[var(--color-text-muted)] max-w-lg mx-auto text-lg">Who are we architecting a session for today?</p>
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
                <div className="max-w-3xl mx-auto space-y-4">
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
                                    className="w-full text-left p-6 bg-gradient-to-r from-[var(--color-surface)] to-[var(--color-bg-base)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-[var(--color-primary)] transition-all duration-300 group flex items-center gap-6 relative overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-primary)] opacity-5 rounded-full blur-3xl group-hover:opacity-20 transition-opacity"></div>

                                    <div className="w-16 h-16 rounded-full bg-[var(--color-bg-base)] border border-[var(--color-border)] text-[var(--color-primary)] flex items-center justify-center font-headline text-2xl font-bold group-hover:scale-110 group-hover:bg-[var(--color-primary)] group-hover:text-white transition-all shadow-sm shrink-0">
                                        {child.name.charAt(0)}
                                    </div>

                                    <div className="flex-1">
                                        <h3 className="font-headline text-2xl text-[var(--color-text)] mb-1 group-hover:text-[var(--color-primary)] transition-colors">{child.name}</h3>
                                        <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
                                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                            <span className="truncate max-w-sm">Targeting: {child.goals[0]?.text || "General IEP"}</span>
                                        </div>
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
