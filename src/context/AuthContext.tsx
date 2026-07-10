import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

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
}

interface AuthContextType {
    isAuthenticated: boolean;
    role: Role;
    schoolId: string | null;
    teacherId: string | null;
    childId: string | null; // For Parent Role
    currentSchool: School | null;
    currentTeacher: Teacher | null;

    // Registration and Auth
    registerSchool: (name: string, adminPassword: string) => School;
    registerTeacher: (schoolId: string, name: string, password: string) => Teacher;
    loginSchool: (schoolId: string, adminPassword: string) => boolean;
    loginTeacher: (schoolId: string, teacherId: string, password: string) => boolean;
    loginParent: (schoolId: string, childId: string) => boolean;
    logout: () => void;

    // DB Accessors
    getTeachersBySchool: (schoolId: string) => Teacher[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper for generating IDs
function generateId(prefix: string) {
    return `${prefix}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [role, setRole] = useState<Role>(null);
    const [schoolId, setSchoolId] = useState<string | null>(null);
    const [teacherId, setTeacherId] = useState<string | null>(null);
    const [childId, setChildId] = useState<string | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

    const [isInitializing, setIsInitializing] = useState(true);

    // Db State
    const [schools, setSchools] = useState<School[]>([]);
    const [teachers, setTeachers] = useState<Teacher[]>([]);

    useEffect(() => {
        // Hydrate DB
        const storedSchools = localStorage.getItem('kramik-db-schools');
        const storedTeachers = localStorage.getItem('kramik-db-teachers');
        if (storedSchools) setSchools(JSON.parse(storedSchools));
        if (storedTeachers) setTeachers(JSON.parse(storedTeachers));

        // Hydrate active session
        const savedRole = localStorage.getItem('kramik-session-role') as Role;
        const savedSchool = localStorage.getItem('kramik-session-school');
        const savedTeacher = localStorage.getItem('kramik-session-teacher');
        const savedChild = localStorage.getItem('kramik-session-child');

        if (savedRole && savedSchool) {
            setRole(savedRole);
            setSchoolId(savedSchool);
            setTeacherId(savedTeacher || null);
            setChildId(savedChild || null);
            setIsAuthenticated(true);
        }
        setIsInitializing(false);
    }, []);

    // Sync DB to localstorage
    useEffect(() => {
        if (!isInitializing) {
            localStorage.setItem('kramik-db-schools', JSON.stringify(schools));
            localStorage.setItem('kramik-db-teachers', JSON.stringify(teachers));
        }
    }, [schools, teachers, isInitializing]);

    const registerSchool = useCallback((name: string, adminPassword: string) => {
        const newSchool: School = { schoolId: generateId('SCH'), name, adminPassword };
        setSchools(prev => [...prev, newSchool]);
        return newSchool;
    }, []);

    const registerTeacher = useCallback((targetSchoolId: string, name: string, password: string) => {
        const newTeacher: Teacher = { teacherId: generateId('TCH'), schoolId: targetSchoolId, name, password };
        setTeachers(prev => [...prev, newTeacher]);
        return newTeacher;
    }, []);

    const loginSchool = useCallback((inputSchoolId: string, adminPassword: string) => {
        const school = schools.find(s => s.schoolId === inputSchoolId && s.adminPassword === adminPassword);
        if (school) {
            localStorage.setItem('kramik-session-role', 'school');
            localStorage.setItem('kramik-session-school', school.schoolId);
            setRole('school');
            setSchoolId(school.schoolId);
            setTeacherId(null);
            setChildId(null);
            setIsAuthenticated(true);
            return true;
        }
        return false;
    }, [schools]);

    const loginTeacher = useCallback((inputSchoolId: string, inputTeacherId: string, password: string) => {
        const teacher = teachers.find(t =>
            t.schoolId === inputSchoolId &&
            t.teacherId === inputTeacherId &&
            t.password === password
        );
        if (teacher) {
            localStorage.setItem('kramik-session-role', 'teacher');
            localStorage.setItem('kramik-session-school', teacher.schoolId);
            localStorage.setItem('kramik-session-teacher', teacher.teacherId);
            setRole('teacher');
            setSchoolId(teacher.schoolId);
            setTeacherId(teacher.teacherId);
            setChildId(null);
            setIsAuthenticated(true);
            return true;
        }
        return false;
    }, [teachers]);

    const loginParent = useCallback((inputSchoolId: string, inputChildId: string) => {
        const schoolExists = schools.find(s => s.schoolId === inputSchoolId);
        if (schoolExists && inputChildId.startsWith('child-')) {
            localStorage.setItem('kramik-session-role', 'parent');
            localStorage.setItem('kramik-session-school', inputSchoolId);
            localStorage.setItem('kramik-session-child', inputChildId);
            setRole('parent');
            setSchoolId(inputSchoolId);
            setChildId(inputChildId);
            setTeacherId(null);
            setIsAuthenticated(true);
            return true;
        }
        return false;
    }, [schools]);

    const logout = useCallback(() => {
        localStorage.removeItem('kramik-session-role');
        localStorage.removeItem('kramik-session-school');
        localStorage.removeItem('kramik-session-teacher');
        localStorage.removeItem('kramik-session-child');
        setRole(null);
        setSchoolId(null);
        setTeacherId(null);
        setChildId(null);
        setIsAuthenticated(false);
    }, []);

    const getTeachersBySchool = useCallback((targetSchoolId: string) => {
        return teachers.filter(t => t.schoolId === targetSchoolId);
    }, [teachers]);

    const currentSchool = schools.find(s => s.schoolId === schoolId) || null;
    const currentTeacher = teachers.find(t => t.teacherId === teacherId) || null;

    if (isInitializing) return null;

    return (
        <AuthContext.Provider value={{
            isAuthenticated, role, schoolId, teacherId, childId, currentSchool, currentTeacher,
            registerSchool, registerTeacher, loginSchool, loginTeacher, loginParent, logout, getTeachersBySchool
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
