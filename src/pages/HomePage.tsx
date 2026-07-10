import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useChildren } from '@/hooks/useChildren';
import { useAuth } from '@/context/AuthContext';
import { Smile, Plus, UserPlus, Users, Target, Activity, Settings2 } from 'lucide-react';

export function HomePage() {
    const { children, addChild } = useChildren();
    const { currentTeacher, currentSchool } = useAuth();
    const navigate = useNavigate();
    const [isAdding, setIsAdding] = useState(false);

    const [newName, setNewName] = useState('');
    const [newGoal, setNewGoal] = useState('');

    const [showFilters, setShowFilters] = useState(false);
    const [sortBy, setSortBy] = useState<'alpha' | 'goals'>('alpha');

    const handleAdd = () => {
        if (newName.trim() && newGoal.trim()) {
            addChild(newName, undefined, [newGoal], ["Visual learner"], ["Short attention span"]);
            setIsAdding(false);
            setNewName('');
            setNewGoal('');
        }
    };

    return (
        <div className="min-h-screen bg-[var(--color-bg-base)] text-[var(--color-text)] flex flex-col pt-12 pb-24 px-6 relative overflow-hidden font-sans">

            {/* Decorative Blob */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-secondary)] rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/4 pointer-events-none" />

            {/* Hero Greeting */}
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="mb-10 z-10 flex justify-between items-end"
            >
                <div>
                    <p className="text-sm font-medium tracking-wide text-[var(--color-text-muted)] uppercase mb-2">{currentSchool?.name || 'Workspace'}</p>
                    <h1 className="font-headline text-4xl leading-tight text-[var(--color-text)]">
                        Morning,<br />
                        <span className="text-[var(--color-primary)] font-serif italic pr-2">{currentTeacher?.name ? currentTeacher.name.split(' ')[0] : 'Educator'}</span> ☀️
                    </h1>
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="w-12 h-12 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center shadow-md hover:shadow-lg transition-transform hover:scale-105"
                >
                    <UserPlus size={20} />
                </button>
            </motion.div>

            {/* Add Student Modal / Form */}
            <AnimatePresence>
                {isAdding && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-8 z-10"
                    >
                        <div className="bg-[var(--color-surface)] p-6 rounded-[var(--radius-lg)] shadow-[var(--shadow-md)] border border-[var(--color-border)]">
                            <h3 className="font-headline text-xl mb-4">New Student Entry</h3>
                            <input
                                type="text"
                                placeholder="Student Name"
                                className="w-full mb-3 px-4 py-3 bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                                value={newName}
                                onChange={e => setNewName(e.target.value)}
                            />
                            <input
                                type="text"
                                placeholder="Primary IEP Goal (e.g. Improve Eye Contact)"
                                className="w-full mb-4 px-4 py-3 bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                                value={newGoal}
                                onChange={e => setNewGoal(e.target.value)}
                            />
                            <div className="flex gap-3">
                                <button
                                    onClick={handleAdd}
                                    disabled={!newName.trim() || !newGoal.trim()}
                                    className="flex-1 py-3 bg-[var(--color-primary)] text-white rounded-lg font-medium disabled:opacity-50"
                                >
                                    Save Profile
                                </button>
                                <button
                                    onClick={() => setIsAdding(false)}
                                    className="px-6 py-3 bg-[var(--color-secondary)] text-[var(--color-text)] rounded-lg font-medium"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Children List */}
            {/* Dashboard Metrics */}
            <div className="grid grid-cols-3 gap-4 mb-10 z-10">
                <div className="bg-[var(--color-surface)] p-5 rounded-2xl border border-[var(--color-border)] shadow-sm">
                    <div className="flex items-center gap-3 text-[var(--color-text-muted)] mb-2"><Users size={18} /> <span className="text-sm font-semibold uppercase">Roster</span></div>
                    <p className="text-3xl font-headline">{children.length}</p>
                </div>
                <div className="bg-[var(--color-surface)] p-5 rounded-2xl border border-[var(--color-border)] shadow-sm">
                    <div className="flex items-center gap-3 text-[var(--color-primary)] mb-2"><Target size={18} /> <span className="text-sm font-semibold uppercase">Active Goals</span></div>
                    <p className="text-3xl font-headline">{children.reduce((acc, c) => acc + c.goals.length, 0)}</p>
                </div>
                <div className="bg-[var(--color-surface)] p-5 rounded-2xl border border-[var(--color-border)] shadow-sm">
                    <div className="flex items-center gap-3 text-emerald-500 mb-2"><Activity size={18} /> <span className="text-sm font-semibold uppercase">System</span></div>
                    <p className="text-3xl font-headline text-emerald-500">Live</p>
                </div>
            </div>

            {/* IEP Database Header */}
            <div className="flex justify-between items-center mb-6 z-10 border-b border-[var(--color-border)] pb-4">
                <h2 className="text-xl font-headline font-semibold">Active Caseload (IEP Database)</h2>
                <div className="flex items-center gap-4">
                    <AnimatePresence>
                        {showFilters && (
                            <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }} className="flex gap-2 overflow-hidden">
                                <button onClick={() => setSortBy('alpha')} className={`text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full border transition-colors whitespace-nowrap ${sortBy === 'alpha' ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[var(--color-border)] hover:border-[var(--color-primary)]'}`}>A-Z</button>
                                <button onClick={() => setSortBy('goals')} className={`text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full border transition-colors whitespace-nowrap ${sortBy === 'goals' ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[var(--color-border)] hover:border-[var(--color-primary)]'}`}>Goals</button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`text-sm font-medium transition-colors flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${showFilters ? 'bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text)]' : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-surface)]'}`}
                    >
                        <Settings2 size={16} /> Filter
                    </button>
                </div>
            </div>

            {/* Children Grid */}
            <div className="z-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                {children.length === 0 && !isAdding && (
                    <div className="col-span-full text-center py-16 bg-[var(--color-surface)] border border-dashed border-[var(--color-border)] rounded-2xl">
                        <UserPlus size={40} className="mx-auto mb-4 opacity-40" />
                        <p className="text-[var(--color-text-muted)]">Your caseload is currently empty. Add your first student.</p>
                    </div>
                )}
                {[...children]
                    .sort((a, b) => sortBy === 'alpha' ? a.name.localeCompare(b.name) : b.goals.length - a.goals.length)
                    .map((child, i) => (
                        <motion.div
                            key={child.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: i * 0.1, ease: "easeOut" }}
                        >
                            <div className="bg-[var(--color-surface)] p-6 rounded-[var(--radius-lg)] shadow-sm border border-[var(--color-border)] flex flex-col h-full hover:border-[var(--color-primary)] transition-colors">
                                <div className="flex items-start justify-between mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-[var(--color-text)] text-[var(--color-bg-base)] flex items-center justify-center font-headline text-xl">
                                            {child.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="font-headline text-xl font-bold">{child.name}</h3>
                                            <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold">Age: {child.age || 'N/A'}</p>
                                        </div>
                                    </div>
                                    <span className="bg-[var(--color-primary)] bg-opacity-10 text-[var(--color-primary)] px-3 py-1 rounded-full text-xs font-bold">
                                        {child.goals.length} Goals
                                    </span>
                                </div>

                                <div className="flex-1 mb-6">
                                    <p className="text-sm text-[var(--color-text-muted)] italic max-w-sm line-clamp-2 pl-4 border-l-2 border-[var(--color-border)]">
                                        "{child.goals[0]?.text || "No primary goal defined yet."}"
                                    </p>
                                </div>

                                <button
                                    onClick={() => navigate(`/app/child/${child.id}`)}
                                    className="w-full py-3 bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-xl font-semibold text-sm hover:bg-[var(--color-text)] hover:text-[var(--color-bg-base)] transition-all flex items-center justify-center gap-2"
                                >
                                    Open IEP Profile <Target size={16} />
                                </button>
                            </div>
                        </motion.div>
                    ))}
            </div>

        </div>
    );
}
