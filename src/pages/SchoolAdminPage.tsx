import { useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';
import { Plus, User, Key, Users, Activity, ShieldCheck, TrendingUp } from 'lucide-react';
import { getKramikEngine } from '@/lib/kramikEngine';

export function SchoolAdminPage() {
    const { registerTeacher, getTeachersBySchool, schoolId, currentSchool } = useAuth();

    const [teacherName, setTeacherName] = useState('');
    const [teacherPass, setTeacherPass] = useState('');
    const [educatorRole, setEducatorRole] = useState('class_teacher');
    const [lastGeneratedId, setLastGeneratedId] = useState<string | null>(null);
    const [formError, setFormError] = useState('');

    const institutionStats = useMemo(() => {
        const engine = getKramikEngine();
        const db = engine.storage.db;
        const students = db.students.filter((s) => !schoolId || s.institutionId === schoolId);
        const studentIds = new Set(students.map((s) => s.id));
        const sessions = db.sessions.filter((s) => studentIds.has(s.studentId));
        const evals = students.map((s) => {
            const goals = db.learningGoals.filter((g) => g.studentId === s.id);
            const g = goals[0];
            return g ? engine.QuantumEngine.evaluateGoal(g.id) : null;
        }).filter((e): e is NonNullable<typeof e> => Boolean(e && !e.error && (e.sessionsCount ?? 0) > 0));
        const avgIndep = evals.length > 0
            ? Math.round(evals.reduce((sum, e) => sum + (e.currentIndependenceRate ?? 0), 0) / evals.length)
            : 0;
        return { studentsCount: students.length, sessionsCount: sessions.length, avgIndep };
    }, [schoolId]);

    if (!schoolId) return null;

    const teachers = getTeachersBySchool(schoolId);

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        if (!teacherName.trim() || !teacherPass.trim()) {
            setFormError('Enter an educator name and initial password to continue.');
            return;
        }
        setFormError('');
        const t = registerTeacher(schoolId, teacherName.trim(), teacherPass.trim(), educatorRole);
        setLastGeneratedId(t.teacherId);
        setTeacherName('');
        setTeacherPass('');
    };

    return (
        <div className="py-4 sm:py-6 max-w-5xl mx-auto space-y-8">
            <header className="page-heading">
                <div>
                    <h1>{currentSchool?.name || 'School'} Administration</h1>
                    <p>Oversee institutional educator accounts, learner caseloads, and real-time intervention continuity.</p>
                </div>
                <div className="status-chip" style={{ padding: '8px 16px' }}>
                    <ShieldCheck size={15} /> Root ID: <span className="font-mono">{schoolId}</span>
                </div>
            </header>

            <section className="metric-grid" aria-label="Institutional summary">
                <div className="metric-card">
                    <div className="metric-label"><Users size={15} /> Active educators</div>
                    <div className="metric-value">{teachers.length}</div>
                    <div className="metric-note">Provisioned in this institution</div>
                </div>
                <div className="metric-card">
                    <div className="metric-label"><Activity size={15} /> Learners &amp; sessions</div>
                    <div className="metric-value">{institutionStats.studentsCount} · {institutionStats.sessionsCount}</div>
                    <div className="metric-note">Enrolled learners · logged sessions</div>
                </div>
                <div className="metric-card">
                    <div className="metric-label"><TrendingUp size={15} /> Avg independence</div>
                    <div className="metric-value">{institutionStats.avgIndep}%</div>
                    <div className="metric-note">Average across recorded sessions</div>
                </div>
            </section>

            <div className="grid md:grid-cols-2 gap-6">
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="surface surface-pad h-fit">
                    <div className="section-heading">
                        <div>
                            <h2>Provision Educator Account</h2>
                            <p>Create credentials for class educators, subject specialists, or coordinators.</p>
                        </div>
                        <span className="status-chip"><Plus size={14} /> New</span>
                    </div>

                    <form onSubmit={handleRegister} className="space-y-4">
                        <div>
                            <label className="field-label">Educator Name</label>
                            <div className="login-input-wrap">
                                <User size={16} />
                                <input required type="text" value={teacherName} onChange={(e) => setTeacherName(e.target.value)} placeholder="e.g. Priya Nair" />
                            </div>
                        </div>
                        <div>
                            <label className="field-label">Role</label>
                            <div className="login-input-wrap">
                                <select value={educatorRole} onChange={(e) => setEducatorRole(e.target.value)} className="w-full bg-transparent outline-none text-xs font-bold">
                                    <option value="class_teacher">Class Educator</option>
                                    <option value="academic_coordinator">Academic Coordinator</option>
                                    <option value="subject_teacher">Subject Specialist</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="field-label">Initial Password</label>
                            <div className="login-input-wrap">
                                <Key size={16} />
                                <input required type="password" value={teacherPass} onChange={(e) => setTeacherPass(e.target.value)} placeholder="Set temporary password" />
                            </div>
                        </div>
                        <button type="submit" className="action-primary w-full">
                            <Plus size={16} /> Provision Educator Account
                        </button>
                    </form>
                    {formError && <p className="form-message form-message-error mt-3" role="alert">{formError}</p>}

                    {lastGeneratedId && (
                        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mt-5 p-4 rounded-2xl bg-[var(--beech)] text-center border border-[var(--ink-hairline)]">
                            <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--teal-ink)] mb-1">Account Ready — Educator ID</p>
                            <p className="font-mono text-base font-bold select-all text-[var(--ink)]">{lastGeneratedId}</p>
                        </motion.div>
                    )}
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="surface surface-pad">
                    <div className="section-heading">
                        <div>
                            <h2>Active Educators ({teachers.length})</h2>
                            <p>Verified staff members with workspace access.</p>
                        </div>
                    </div>

                    {teachers.length === 0 ? (
                        <p className="text-sm text-[var(--muted)]">No educators enrolled yet.</p>
                    ) : (
                        <div className="space-y-3">
                            {teachers.map((t) => (
                                <div key={t.teacherId} className="flex justify-between items-center p-3.5 rounded-2xl bg-[var(--cream)] border border-[var(--ink-hairline)]">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <span className="avatar">{t.name.slice(0, 1).toUpperCase()}</span>
                                        <div className="min-w-0">
                                            <p className="font-extrabold text-sm truncate">{t.name}</p>
                                            <p className="text-xs font-mono text-[var(--muted)] truncate">{t.email || t.teacherId}</p>
                                        </div>
                                    </div>
                                    <span className="status-chip">Active</span>
                                </div>
                            ))}
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
