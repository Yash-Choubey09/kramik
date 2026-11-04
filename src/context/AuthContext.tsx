import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { getKramikEngine, type KramikSession, type KramikUser } from '@/lib/kramikEngine';

type Role = 'school' | 'teacher' | 'parent' | null;

interface School {
    schoolId: string;
    name: string;
    adminPassword: string;
}

interface Teacher {
    teacherId: string;
    schoolId: string;
    name: string;
    password: string;
    email?: string;
}

interface AuthContextType {
    isAuthenticated: boolean;
    role: Role;
    schoolId: string | null;
    teacherId: string | null;
    childId: string | null;
    currentSchool: School | null;
    currentTeacher: Teacher | null;
    registerSchool: (name: string, adminPassword: string) => School;
    registerTeacher: (schoolId: string, name: string, password: string) => Teacher;
    loginSchool: (schoolId: string, adminPassword: string) => boolean;
    loginTeacher: (schoolId: string, teacherId: string, password: string) => boolean;
    loginParent: (schoolId: string, childId: string) => boolean;
    loginCredentials: (email: string, password: string) => { success: boolean; error?: string };
    registerInstitution: (name: string, email: string, password: string) => { success: boolean; error?: string };
    logout: () => void;
    getTeachersBySchool: (schoolId: string) => Teacher[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function mapRole(role: KramikSession['role']): Role {
    if (role === 'school_admin') return 'school';
    if (['class_teacher', 'subject_teacher', 'academic_coordinator'].includes(role)) return 'teacher';
    if (['parent', 'therapist'].includes(role)) return 'parent';
    return null;
}

function applySession(session: KramikSession | null, setters: {
    setRole: (value: Role) => void;
    setSchoolId: (value: string | null) => void;
    setTeacherId: (value: string | null) => void;
    setChildId: (value: string | null) => void;
    setAuthenticated: (value: boolean) => void;
}) {
    setters.setRole(session ? mapRole(session.role) : null);
    setters.setSchoolId(session?.institutionId || null);
    setters.setTeacherId(session && mapRole(session.role) === 'teacher' ? session.userId : null);
    setters.setChildId(session?.linkedStudentIds[0] || session?.authorizedStudentIds[0] || null);
    setters.setAuthenticated(Boolean(session));
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [role, setRole] = useState<Role>(null);
    const [schoolId, setSchoolId] = useState<string | null>(null);
    const [teacherId, setTeacherId] = useState<string | null>(null);
    const [childId, setChildId] = useState<string | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        applySession(getKramikEngine().Auth.getSession(), {
            setRole,
            setSchoolId,
            setTeacherId,
            setChildId,
            setAuthenticated: setIsAuthenticated,
        });
        setReady(true);
    }, []);

    const loginCredentials = useCallback((email: string, password: string) => {
        const result = getKramikEngine().Auth.login(email, password);
        if (result.success && result.session) {
            applySession(result.session, {
                setRole,
                setSchoolId,
                setTeacherId,
                setChildId,
                setAuthenticated: setIsAuthenticated,
            });
        }
        return { success: result.success, error: result.error };
    }, []);

    const registerInstitution = useCallback((name: string, email: string, password: string) => {
        const result = getKramikEngine().Auth.registerSchool({
            institutionName: name,
            officialEmail: email,
            password,
            address: 'Institution address pending',
            contactNumber: '',
            principalName: name,
        });
        if (result.success && result.session) {
            applySession(result.session, {
                setRole,
                setSchoolId,
                setTeacherId,
                setChildId,
                setAuthenticated: setIsAuthenticated,
            });
        }
        return { success: result.success, error: result.success ? undefined : 'Unable to register institution.' };
    }, []);

    const registerSchool = useCallback((name: string, adminPassword: string): School => {
        const email = `admin.${Date.now()}@kramik.local`;
        const result = registerInstitution(name, email, adminPassword);
        if (!result.success) throw new Error(result.error || 'Unable to register school.');
        return { schoolId: schoolId || '', name, adminPassword };
    }, [registerInstitution, schoolId]);

    const registerTeacher = useCallback((institutionId: string, name: string, password: string): Teacher => {
        const email = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@${institutionId}.kramik.local`;
        const user = getKramikEngine().InstitutionManager.addTeacher(institutionId, {
            email,
            password,
            fullName: name,
            role: 'subject_teacher',
        });
        return { teacherId: user.id, schoolId: institutionId, name, password, email };
    }, []);

    const loginSchool = useCallback((inputSchoolId: string, password: string) => {
        const institution = getKramikEngine().storage.db.institutions.find((item) => item.id === inputSchoolId);
        const admin = getKramikEngine().storage.db.users.find((item) =>
            item.institutionId === inputSchoolId && item.role === 'school_admin'
        );
        return Boolean(institution && admin && loginCredentials(admin.email, password).success);
    }, [loginCredentials]);

    const loginTeacher = useCallback((inputSchoolId: string, inputTeacherId: string, password: string) => {
        const teacher = getKramikEngine().storage.db.users.find((item) =>
            item.institutionId === inputSchoolId && item.id === inputTeacherId
        );
        return Boolean(teacher && loginCredentials(teacher.email, password).success);
    }, [loginCredentials]);

    const loginParent = useCallback((inputSchoolId: string, inputChildId: string) => {
        const child = getKramikEngine().storage.db.students.find((student) =>
            student.id === inputChildId && student.institutionId === inputSchoolId
        );
        const parent = getKramikEngine().storage.db.users.find((user) =>
            user.institutionId === inputSchoolId &&
            (user.linkedStudentIds || user.authorizedStudentIds || []).includes(inputChildId)
        );
        return Boolean(child && parent && loginCredentials(parent.email, 'parent123').success);
    }, [loginCredentials]);

    const logout = useCallback(() => {
        getKramikEngine().Auth.logout();
        applySession(null, {
            setRole,
            setSchoolId,
            setTeacherId,
            setChildId,
            setAuthenticated: setIsAuthenticated,
        });
    }, []);

    const currentSchool = schoolId
        ? (() => {
            const institution = getKramikEngine().storage.db.institutions.find((item) => item.id === schoolId);
            return institution ? { schoolId: institution.id, name: institution.name, adminPassword: '' } : null;
        })()
        : null;
    const currentTeacher = teacherId
        ? (() => {
            const user = getKramikEngine().storage.db.users.find((item) => item.id === teacherId);
            return user ? { teacherId: user.id, schoolId: user.institutionId, name: user.fullName, password: '', email: user.email } : null;
        })()
        : null;
    const getTeachersBySchool = useCallback((institutionId: string) => getKramikEngine().storage.db.users
        .filter((user: KramikUser) => user.institutionId === institutionId && ['class_teacher', 'subject_teacher', 'academic_coordinator'].includes(user.role))
        .map((user) => ({ teacherId: user.id, schoolId: user.institutionId, name: user.fullName, password: '', email: user.email })), []);

    if (!ready) return null;
    return <AuthContext.Provider value={{
        isAuthenticated, role, schoolId, teacherId, childId, currentSchool, currentTeacher,
        registerSchool, registerTeacher, loginSchool, loginTeacher, loginParent, loginCredentials,
        registerInstitution, logout, getTeachersBySchool,
    }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
}
