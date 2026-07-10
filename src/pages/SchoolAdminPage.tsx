import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';
import { Plus, User, Key, Users } from 'lucide-react';

export function SchoolAdminPage() {
    const { registerTeacher, getTeachersBySchool, schoolId } = useAuth();

    const [teacherName, setTeacherName] = useState('');
    const [teacherPass, setTeacherPass] = useState('');
    const [lastGeneratedId, setLastGeneratedId] = useState<string | null>(null);

    if (!schoolId) return null;

    const teachers = getTeachersBySchool(schoolId);

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        if (!teacherName || !teacherPass) return;
        const t = registerTeacher(schoolId, teacherName, teacherPass);
        setLastGeneratedId(t.teacherId);
        setTeacherName('');
        setTeacherPass('');
    };

    return (
        <div className="py-6 sm:py-10 px-4 sm:px-0 max-w-4xl mx-auto space-y-10">

            <div>
                <h1 className="text-3xl font-headline tracking-tight mb-2">School Admin Portal</h1>
                <p className="text-[var(--color-text-muted)]">Manage your institution's educators effortlessly.</p>
                <div className="mt-4 p-4 bg-[var(--color-primary)] text-white rounded-xl inline-block shadow-sm">
                    <span className="opacity-80 text-xs uppercase tracking-widest block mb-1">Your School Root ID</span>
                    <span className="font-mono text-lg font-bold">{schoolId}</span>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Registration Module */}
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-3xl p-6 sm:p-8 shadow-sm h-fit">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[var(--color-border)]">
                        <div className="p-2 bg-[var(--color-primary)] bg-opacity-10 text-[var(--color-primary)] rounded-lg">
                            <Plus size={20} />
                        </div>
                        <h2 className="text-xl font-headline">Register Educator</h2>
                    </div>

                    <form onSubmit={handleRegister} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-[var(--color-text-muted)] mb-1 uppercase tracking-wider">Educator Name</label>
                            <div className="relative">
                                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                                <input required type="text" value={teacherName} onChange={e => setTeacherName(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-[var(--color-text-muted)] mb-1 uppercase tracking-wider">Initial Password</label>
                            <div className="relative">
                                <Key size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                                <input required type="password" value={teacherPass} onChange={e => setTeacherPass(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
                            </div>
                        </div>
                        <button type="submit" className="w-full bg-[var(--color-text)] text-[var(--color-bg-base)] py-3 rounded-xl text-sm font-semibold shadow hover:opacity-90">
                            Provision Teacher Account
                        </button>
                    </form>

                    {lastGeneratedId && (
                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mt-6 bg-[var(--color-success)] bg-opacity-10 border border-[var(--color-success)] p-4 rounded-xl text-center">
                            <p className="text-xs font-semibold text-[var(--color-success)] mb-1 uppercase tracking-wider">Success: Provide this ID to the teacher</p>
                            <p className="font-mono text-lg font-bold text-[var(--color-success)] select-all">{lastGeneratedId}</p>
                        </motion.div>
                    )}

                </motion.div>

                {/* Existing Teachers List */}
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-3xl p-6 sm:p-8">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[var(--color-border)]">
                        <div className="p-2 bg-[var(--color-text-muted)] bg-opacity-10 text-[var(--color-text-muted)] rounded-lg">
                            <Users size={20} />
                        </div>
                        <h2 className="text-xl font-headline">Active Educators</h2>
                    </div>

                    {teachers.length === 0 ? (
                        <p className="text-[var(--color-text-muted)] text-sm italic">You have no educators enrolled yet.</p>
                    ) : (
                        <div className="space-y-3">
                            {teachers.map(t => (
                                <div key={t.teacherId} className="flex justify-between items-center p-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl">
                                    <div>
                                        <p className="font-semibold text-sm">{t.name}</p>
                                        <p className="text-xs font-mono text-[var(--color-text-muted)]">{t.teacherId}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </motion.div>

            </div>
        </div>
    );
}
