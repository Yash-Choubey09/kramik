import { useNavigate } from 'react-router-dom';
import { useChildren } from '@/hooks/useChildren';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, ArrowRight, UserCircle2 } from 'lucide-react';

export function ReportsHub() {
    const { children } = useChildren();
    const navigate = useNavigate();

    return (
        <div className="py-6 sm:py-10 px-4 sm:px-0">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-center">
                <div className="mx-auto bg-[var(--color-success)] text-white w-14 h-14 rounded-full flex items-center justify-center mb-4 shadow-lg shadow-[var(--color-success)]/20">
                    <LineChart size={28} />
                </div>
                <h1 className="font-headline text-3xl sm:text-4xl leading-tight text-[var(--color-text)] mb-3">Parent Reports</h1>
                <p className="text-[var(--color-text-muted)] max-w-lg mx-auto">Select a student to log post-session observations and automatically dispatch a neuro-affirming progress report to the Parent Portal.</p>
            </motion.div>

            {children.length === 0 ? (
                <div className="text-center py-20 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-lg)]">
                    <UserCircle2 size={48} className="mx-auto text-[var(--color-text-muted)] mb-4 opacity-50" />
                    <p className="text-[var(--color-text-muted)]">No students enrolled yet.</p>
                    <button onClick={() => navigate('/app')} className="mt-4 text-[var(--color-success)] hover:underline font-semibold">
                        Go to IEP Manager
                    </button>
                </div>
            ) : (
                <div className="max-w-3xl mx-auto space-y-4">
                    <AnimatePresence>
                        {children.map((child, i) => (
                            <motion.div
                                key={child.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.05 }}
                            >
                                <button
                                    onClick={() => navigate(`/app/log/${child.id}`)}
                                    className="w-full text-left p-6 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-sm hover:shadow-[var(--shadow-md)] hover:border-[var(--color-success)] transition-all group flex items-center justify-between"
                                >
                                    <div>
                                        <div className="w-10 h-10 rounded-full bg-[var(--color-success)] text-white flex items-center justify-center font-headline text-xl mb-3 group-hover:scale-110 transition-transform">
                                            {child.name.charAt(0)}
                                        </div>
                                        <h3 className="font-semibold text-lg">{child.name}</h3>
                                        <p className="text-sm text-[var(--color-text-muted)] truncate max-w-[200px]">
                                            {child.goals[0]?.text || "No active goals"}
                                        </p>
                                    </div>
                                    <ArrowRight size={20} className="text-[var(--color-text-muted)] group-hover:text-[var(--color-success)] transition-colors" />
                                </button>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
