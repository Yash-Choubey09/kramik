import { useState, useEffect, useCallback } from 'react';

export function useLocalStorage<T>(key: string, fallback: T): [T, (val: T | ((prev: T) => T)) => void] {
    const [value, setValue] = useState<T>(() => {
        try {
            const stored = localStorage.getItem(key);
            return stored ? (JSON.parse(stored) as T) : fallback;
        } catch {
            return fallback;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // Storage full or unavailable — silently degrade
        }
    }, [key, value]);

    const setStoredValue = useCallback((val: T | ((prev: T) => T)) => {
        setValue(val);
    }, []);

    return [value, setStoredValue];
}
