import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, BookOpen, KeyRound, Sparkles, Building2, UserCircle2, Heart } from 'lucide-react';

export function LoginPage() {
    const { loginSchool, loginTeacher, loginParent, registerSchool } = useAuth();
    const navigate = useNavigate();

    // Read query params for initial tab
    const searchParams = new URLSearchParams(window.location.search);
    const initialRole = searchParams.get('role') === 'school' ? 'admin' : (searchParams.get('role') === 'parent' ? 'parent' : 'teacher');

    const [activeTab, setActiveTab] = useState<'admin' | 'teacher' | 'parent'>(initialRole);
    const [adminMode, setAdminMode] = useState<'login' | 'register'>('login');

    // Registration States
    const [newSchoolName, setNewSchoolName] = useState('');
    const [newAdminPwd, setNewAdminPwd] = useState('');
    const [generatedSchoolId, setGeneratedSchoolId] = useState<string | null>(null);

    // Login States
    const [schoolId, setSchoolId] = useState('');
    const [teacherId, setTeacherId] = useState('');
    const [childId, setChildId] = useState(''); // Parent uses childId 
    const [password, setPassword] = useState('');

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const resetError = () => setError('');

    const handleAdminRegister = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newSchoolName || !newAdminPwd) return setError('All fields required.');

        // Register in DB
        const school = registerSchool(newSchoolName, newAdminPwd);
        setGeneratedSchoolId(school.schoolId);

        // Auto populate login fields
        setSchoolId(school.schoolId);
        setPassword(newAdminPwd);
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        setTimeout(() => {
            if (activeTab === 'admin') {
                if (!schoolId || !password) {
                    setError('School ID and Password required.');
                    setLoading(false);
                    return;
                }
                const success = loginSchool(schoolId, password);
                if (success) {
                    navigate('/app');
                } else {
                    setError('Invalid School credentials. Did you register?');
                }
            } else if (activeTab === 'teacher') {
                if (!schoolId || !teacherId || !password) {
                    setError('All 3 credentials are required.');
                    setLoading(false);
                    return;
                }
                const success = loginTeacher(schoolId, teacherId, password);
                if (success) {
                    navigate('/app');
                } else {
                    setError('Invalid Educator credentials.');
                }
            } else if (activeTab === 'parent') {
                if (!schoolId || !childId) {
                    setError('School Root ID and Child Access Code required.');
                    setLoading(false);
                    return;
                }
                const success = loginParent(schoolId, childId);
                if (success) {
                    navigate(`/app/timeline/${childId}`);
                } else {
                    setError('Invalid Parent Access codes.');
                }
            }
            setLoading(false);
        }, 600);
    };

    return (
        <div className="min-h-screen bg-[var(--color-bg-base)] text-[var(--color-text)] flex items-center justify-center p-6 relative overflow-hidden font-sans">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-primary)] opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md bg-[var(--color-surface)] p-6 sm:p-10 rounded-3xl shadow-[var(--shadow-md)] border border-[var(--color-border)] z-10"
            >
                <div className="flex justify-center mb-6">
                    <Sparkles className="text-[var(--color-primary)]" size={32} />
                </div>
                <h2 className="text-3xl font-headline text-center mb-2">Workspace Portal</h2>
                <p className="text-[var(--color-text-muted)] text-center mb-8">Rigorous role-based authentication.</p>

                {/* Top Role Selector */}
                <div className="flex bg-[var(--color-bg-base)] rounded-xl p-1 mb-8 border border-[var(--color-border)] overflow-x-auto">
                    <button
                        type="button"
                        onClick={() => { setActiveTab('admin'); resetError(); }}
                        className={`flex-1 min-w-[100px] py-3 text-xs sm:text-sm font-semibold rounded-lg flex justify-center items-center gap-2 transition-colors ${activeTab === 'admin' ? 'bg-[var(--color-text)] text-[var(--color-bg-base)] shadow' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'}`}
                    >
                        <ShieldAlert size={14} /> Admin
                    </button>
                    <button
                        type="button"
                        onClick={() => { setActiveTab('teacher'); resetError(); }}
                        className={`flex-1 min-w-[100px] py-3 text-xs sm:text-sm font-semibold rounded-lg flex justify-center items-center gap-2 transition-colors ${activeTab === 'teacher' ? 'bg-[var(--color-text)] text-[var(--color-bg-base)] shadow' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'}`}
                    >
                        <BookOpen size={14} /> Educator
                    </button>
                    <button
                        type="button"
                        onClick={() => { setActiveTab('parent'); resetError(); }}
                        className={`flex-1 min-w-[100px] py-3 text-xs sm:text-sm font-semibold rounded-lg flex justify-center items-center gap-2 transition-colors ${activeTab === 'parent' ? 'bg-[var(--color-text)] text-[var(--color-bg-base)] shadow' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'}`}
                    >
                        <Heart size={14} /> Parent
                    </button>
                </div>

                {activeTab === 'admin' && adminMode === 'register' && !generatedSchoolId && (
                    <form onSubmit={handleAdminRegister} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-[var(--color-text-muted)] mb-1 uppercase tracking-wider">School Name</label>
                            <div className="relative">
                                <Building2 size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                                <input required type="text" value={newSchoolName} onChange={e => setNewSchoolName(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-[var(--color-text-muted)] mb-1 uppercase tracking-wider">Admin Password</label>
                            <div className="relative">
                                <KeyRound size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                                <input required type="password" value={newAdminPwd} onChange={e => setNewAdminPwd(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
                            </div>
                        </div>
                        <button type="submit" className="w-full bg-[var(--color-primary)] text-white py-4 rounded-xl font-semibold shadow-[var(--shadow-sm)] hover:opacity-90">
                            Register Institution
                        </button>
                        <div className="text-center mt-4 text-sm font-medium">
                            <span className="text-[var(--color-text-muted)]">Already enrolled? </span>
                            <button type="button" onClick={() => setAdminMode('login')} className="text-[var(--color-primary)] hover:underline">Sign In</button>
                        </div>
                    </form>
                )}

                {/* Showing generated ID after registration */}
                {activeTab === 'admin' && adminMode === 'register' && generatedSchoolId && (
                    <div className="text-center">
                        <div className="bg-[var(--color-success)] bg-opacity-10 text-[var(--color-success)] p-4 rounded-xl border border-[var(--color-success)] mb-6">
                            <p className="font-semibold text-sm mb-1">Registration Successful!</p>
                            <p className="text-xs opacity-80">This is your permanent School ID. Save it.</p>
                            <div className="mt-3 font-mono font-bold text-lg select-all bg-black/10 dark:bg-white/10 p-2 rounded">{generatedSchoolId}</div>
                        </div>
                        <button onClick={() => { setAdminMode('login'); }} className="w-full bg-[var(--color-text)] text-[var(--color-bg-base)] py-4 rounded-xl font-semibold">
                            Proceed to Sign In
                        </button>
                    </div>
                )}

                {(activeTab === 'teacher' || activeTab === 'parent' || (activeTab === 'admin' && adminMode === 'login')) && (
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-[var(--color-text-muted)] mb-1 uppercase tracking-wider">School Root ID</label>
                            <div className="relative">
                                <Building2 size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                                <input type="text" value={schoolId} onChange={(e) => setSchoolId(e.target.value)} placeholder="e.g. SCH-XXXXXX" className="w-full pl-10 pr-4 py-3 bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] uppercase" />
                            </div>
                        </div>

                        {activeTab === 'teacher' && (
                            <div>
                                <label className="block text-xs font-semibold text-[var(--color-text-muted)] mb-1 uppercase tracking-wider">Educator ID</label>
                                <div className="relative">
                                    <UserCircle2 size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                                    <input type="text" value={teacherId} onChange={(e) => setTeacherId(e.target.value)} placeholder="e.g. TCH-XXXXXX" className="w-full pl-10 pr-4 py-3 bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] uppercase" />
                                </div>
                            </div>
                        )}

                        {activeTab === 'parent' && (
                            <div>
                                <label className="block text-xs font-semibold text-[var(--color-text-muted)] mb-1 uppercase tracking-wider">Child Access Code</label>
                                <div className="relative">
                                    <UserCircle2 size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                                    <input type="text" value={childId} onChange={(e) => setChildId(e.target.value)} placeholder="e.g. child-XXXXXX" className="w-full pl-10 pr-4 py-3 bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
                                </div>
                            </div>
                        )}

                        {(activeTab === 'admin' || activeTab === 'teacher') && (
                            <div>
                                <label className="block text-xs font-semibold text-[var(--color-text-muted)] mb-1 uppercase tracking-wider">Access Sequence</label>
                                <div className="relative">
                                    <KeyRound size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
                                </div>
                            </div>
                        )}

                        <AnimatePresence>
                            {error && (
                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[var(--color-danger)] text-sm font-medium">
                                    {error}
                                </motion.p>
                            )}
                        </AnimatePresence>

                        <button type="submit" disabled={loading} className="w-full bg-[var(--color-primary)] text-white py-4 rounded-xl font-semibold shadow hover:opacity-90 flex justify-center mt-2">
                            {loading ? <Sparkles size={20} className="animate-spin" /> : 'Authenticate System'}
                        </button>

                        {activeTab === 'admin' && (
                            <div className="text-center mt-4 text-sm font-medium">
                                <span className="text-[var(--color-text-muted)]">New Institution? </span>
                                <button type="button" onClick={() => { setAdminMode('register'); resetError(); }} className="text-[var(--color-primary)] hover:underline">Deploy Here</button>
                            </div>
                        )}
                    </form>
                )}

                <div className="mt-8 text-center border-t border-[var(--color-border)] pt-4">
                    <button onClick={() => navigate('/')} className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] underline transition-colors">
                        Escape to landing
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
