import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { seedChildren } from '@/data/children';
import type { Child, Goal } from '@/types';

let idCounter = Date.now();
function generateId(prefix: string) {
    return `${prefix}-${(idCounter++).toString(36)}`;
}

export function useChildren() {
    const [children, setChildren] = useLocalStorage<Child[]>('kramik-children', seedChildren);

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

    const updateChild = useCallback((id: string, updates: { name?: string; age?: number; goals?: Goal[] }) => {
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
