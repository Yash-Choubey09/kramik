import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { seedChildren } from '@/data/children';
import type { Child, Goal } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { getEngineChildId, getKramikEngine } from '@/lib/kramikEngine';

let idCounter = Date.now();
function generateId(prefix: string) {
    return `${prefix}-${(idCounter++).toString(36)}`;
}

export function useChildren() {
    const [storedChildren, setChildren] = useLocalStorage<Child[]>('kramik-children', seedChildren);
    const { schoolId, teacherId, childId, role } = useAuth();
    const engine = getKramikEngine();
    const currentUser = engine.storage.db.users.find((user) =>
        user.institutionId === schoolId &&
        (user.id === teacherId || (role === 'school' && user.role === 'school_admin'))
    );
    const accessibleIds = role === 'parent' && childId
        ? [childId]
        : engine.AccessController.getAccessibleStudents(currentUser || null).map((student) => student.id);

    const children = storedChildren.filter((child) => {
        if (!role || !schoolId) return true;
        const normalizedName = child.name.trim().toLowerCase();
        const engineStudent = engine.storage.db.students.find((student) => student.id === child.id)
            || (normalizedName
                ? engine.storage.db.students.find((student) => {
                    const engName = student.fullName.trim().toLowerCase();
                    return engName === normalizedName || engName.split(/\s+/)[0] === normalizedName;
                })
                : undefined);
        return Boolean(engineStudent && accessibleIds.includes(engineStudent.id));
    });

    const addChild = useCallback((name: string, age?: number, goalTexts: string[] = [], strengths: string[] = [], challenges: string[] = []) => {
        const newChildId = generateId('child');
        const goals: Goal[] = goalTexts.map((text) => ({
            id: generateId('goal'),
            text,
        }));
        const newChild: Child = { id: newChildId, name, age, goals, strengths, challenges };

        // Sync directly to KramikEngine so QuantumEngine, Session Studio & Reports see real data immediately
        const eng = getKramikEngine();
        const activeSchoolId = schoolId || eng.storage.db.institutions[0]?.id || 'inst_1';
        const activeClass = currentUser?.assignedClasses?.[0] || 'Grade 2-A';
        if (!eng.storage.db.students.some((s) => s.id === newChildId)) {
            eng.storage.db.students.push({
                id: newChildId,
                fullName: name,
                institutionId: activeSchoolId,
                className: activeClass,
                age: age || 8,
                strengths,
                challenges,
            });
        }
        goals.forEach((g) => {
            eng.storage.db.learningGoals.push({
                id: g.id,
                studentId: newChildId,
                title: g.text,
                domain: 'Individualized IEP',
            });
        });
        eng.storage.save();

        setChildren((prev) => [...prev, newChild]);
        return newChild;
    }, [setChildren, schoolId, currentUser]);

    const updateChild = useCallback((id: string, updates: { name?: string; age?: number; goals?: Goal[]; strengths?: string[]; challenges?: string[] }) => {
        const eng = getKramikEngine();
        const engId = getEngineChildId(id) || id;
        const student = eng.storage.db.students.find((s) => s.id === engId);
        if (student) {
            if (updates.name) student.fullName = updates.name;
            if (updates.age !== undefined) student.age = updates.age;
            if (updates.strengths) student.strengths = updates.strengths;
            if (updates.challenges) student.challenges = updates.challenges;
        }
        if (updates.goals) {
            updates.goals.forEach((g) => {
                const exists = eng.storage.db.learningGoals.some((eg) => eg.studentId === engId && (eg.id === g.id || eg.title === g.text));
                if (!exists) {
                    eng.storage.db.learningGoals.push({
                        id: g.id,
                        studentId: engId,
                        title: g.text,
                        domain: 'Individualized IEP',
                    });
                }
            });
        }
        eng.storage.save();

        setChildren((prev) =>
            prev.map((child) =>
                child.id === id ? { ...child, ...updates } : child
            )
        );
    }, [setChildren]);

    const deleteChild = useCallback((id: string) => {
        const eng = getKramikEngine();
        const engId = getEngineChildId(id) || id;
        eng.storage.db.students = eng.storage.db.students.filter((s) => s.id !== engId);
        eng.storage.db.learningGoals = eng.storage.db.learningGoals.filter((g) => g.studentId !== engId);
        eng.storage.save();
        setChildren((prev) => prev.filter((child) => child.id !== id));
    }, [setChildren]);

    return { children, addChild, updateChild, deleteChild };
}
