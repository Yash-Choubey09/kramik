import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { seedChildren } from '@/data/children';
import type { Child, Goal } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { getKramikEngine } from '@/lib/kramikEngine';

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
        const engineStudent = engine.storage.db.students.find((student) =>
            student.id === child.id || student.fullName.toLowerCase().startsWith(child.name.toLowerCase())
        );
        return Boolean(engineStudent && accessibleIds.includes(engineStudent.id));
    });

    const addChild = useCallback((name: string, age?: number, goalTexts: string[] = [], strengths: string[] = [], challenges: string[] = []) => {
        const childId = generateId('child');
        const goals: Goal[] = goalTexts.map((text) => ({
            id: generateId('goal'),
            text,
        }));
        const newChild: Child = { id: childId, name, age, goals, strengths, challenges };
        setChildren((prev) => [...prev, newChild]);
        return newChild;
    }, [setChildren]);

    const updateChild = useCallback((id: string, updates: { name?: string; age?: number; goals?: Goal[]; strengths?: string[]; challenges?: string[] }) => {
        setChildren((prev) =>
            prev.map((child) =>
                child.id === id ? { ...child, ...updates } : child
            )
        );
    }, [setChildren]);

    const deleteChild = useCallback((id: string) => {
        setChildren((prev) => prev.filter((child) => child.id !== id));
    }, [setChildren]);

    return { children, addChild, updateChild, deleteChild };
}
