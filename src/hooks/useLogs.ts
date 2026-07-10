import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { seedLogs } from '@/data/logs';
import type { LogEntry, Rating, GoalRating } from '@/types';

let logIdCounter = Date.now();

export function useLogs() {
    const [logs, setLogs] = useLocalStorage<LogEntry[]>('kramik-logs', seedLogs);

    // Get or create today's log for a child
    const getTodayLog = useCallback((childId: string): LogEntry | undefined => {
        const todayStr = new Date().toISOString().slice(0, 10);
        return logs.find(
            (log) => log.childId === childId && log.timestamp.slice(0, 10) === todayStr
        );
    }, [logs]);

    // Save a single goal rating immediately (per-tap persistence)
    const saveRating = useCallback((childId: string, goalId: string, rating: Rating) => {
        setLogs((prev) => {
            const todayStr = new Date().toISOString().slice(0, 10);
            const existingIndex = prev.findIndex(
                (log) => log.childId === childId && log.timestamp.slice(0, 10) === todayStr
            );

            if (existingIndex >= 0) {
                // Update existing log entry
                const existing = prev[existingIndex];
                const ratingIndex = existing.ratings.findIndex((r) => r.goalId === goalId);
                const newRating: GoalRating = { goalId, rating };
                const updatedRatings =
                    ratingIndex >= 0
                        ? existing.ratings.map((r, i) => (i === ratingIndex ? newRating : r))
                        : [...existing.ratings, newRating];

                const updated: LogEntry = {
                    ...existing,
                    ratings: updatedRatings,
                    timestamp: new Date().toISOString(),
                };

                return prev.map((log, i) => (i === existingIndex ? updated : log));
            }

            // Create new log entry
            const newLog: LogEntry = {
                id: `log-${(logIdCounter++).toString(36)}`,
                childId,
                ratings: [{ goalId, rating }],
                timestamp: new Date().toISOString(),
            };

            return [...prev, newLog];
        });
    }, [setLogs]);

    // Save a note for today's log
    const saveNote = useCallback((childId: string, note: string) => {
        setLogs((prev) => {
            const todayStr = new Date().toISOString().slice(0, 10);
            const existingIndex = prev.findIndex(
                (log) => log.childId === childId && log.timestamp.slice(0, 10) === todayStr
            );

            if (existingIndex >= 0) {
                const updated: LogEntry = {
                    ...prev[existingIndex],
                    note: note || undefined,
                    timestamp: new Date().toISOString(),
                };
                return prev.map((log, i) => (i === existingIndex ? updated : log));
            }

            // Create new log with just a note
            const newLog: LogEntry = {
                id: `log-${(logIdCounter++).toString(36)}`,
                childId,
                ratings: [],
                note: note || undefined,
                timestamp: new Date().toISOString(),
            };

            return [...prev, newLog];
        });
    }, [setLogs]);

    // Get all of today's logs
    const todayLogs = logs.filter(
        (log) => log.timestamp.slice(0, 10) === new Date().toISOString().slice(0, 10)
    );

    return { logs, todayLogs, getTodayLog, saveRating, saveNote };
}
