import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { seedLogs } from '@/data/logs';
import type { LogEntry, Rating, GoalRating } from '@/types';
import { getEngineChildId, getEngineGoalId, getKramikEngine } from '@/lib/kramikEngine';

let logIdCounter = Date.now();

function ratingToPromptLevel(rating: Rating): string {
    if (rating === 'achieved') return 'Independent';
    if (rating === 'emerging') return 'Verbal Cue';
    return 'Partial Physical';
}

export function useLogs() {
    const [logs, setLogs] = useLocalStorage<LogEntry[]>('kramik-logs', seedLogs);

    const getTodayLog = useCallback((childId: string): LogEntry | undefined => {
        const todayStr = new Date().toISOString().slice(0, 10);
        return logs.find(
            (log) => log.childId === childId && log.timestamp.slice(0, 10) === todayStr
        );
    }, [logs]);

    const syncObservationToEngine = useCallback((childId: string, goalId: string, rating: Rating, note?: string) => {
        try {
            const engine = getKramikEngine();
            const engStudentId = getEngineChildId(childId);
            if (!engStudentId) return;
            const engGoal = engine.storage.db.learningGoals.find((g) => g.id === goalId)
                || engine.storage.db.learningGoals.find((g) => g.studentId === engStudentId);
            const engGoalId = engGoal?.id || getEngineGoalId(childId, '') || goalId;
            const todayStr = new Date().toISOString().slice(0, 10);
            const sessionId = `obs_${engStudentId}_${engGoalId}_${todayStr}`;
            const existing = engine.storage.db.sessions.find((s) => s.id === sessionId);
            const outcome = {
                trialNum: existing?.outcomes ? existing.outcomes.length + 1 : 1,
                promptLevel: ratingToPromptLevel(rating),
                response: rating === 'not_yet' ? 'Needs Support' : 'Success',
                latencySeconds: rating === 'achieved' ? 2.1 : rating === 'emerging' ? 3.8 : 5.4,
            };
            if (existing) {
                existing.outcomes = [...(existing.outcomes || []), outcome];
                if (note) existing.educatorObservation = note;
            } else {
                engine.storage.db.sessions.push({
                    id: sessionId,
                    studentId: engStudentId,
                    goalId: engGoalId,
                    date: new Date().toISOString(),
                    durationMinutes: 15,
                    outcomes: [outcome],
                    educatorObservation: note || 'Classroom observation logged via KRAMIK workspace.',
                });
            }
            engine.storage.save();
        } catch {
            // Engine not loaded yet; localStorage still persists
        }
    }, []);

    const saveRating = useCallback((childId: string, goalId: string, rating: Rating) => {
        syncObservationToEngine(childId, goalId, rating);
        setLogs((prev) => {
            const todayStr = new Date().toISOString().slice(0, 10);
            const existingIndex = prev.findIndex(
                (log) => log.childId === childId && log.timestamp.slice(0, 10) === todayStr
            );

            if (existingIndex >= 0) {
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

            const newLog: LogEntry = {
                id: `log-${(logIdCounter++).toString(36)}`,
                childId,
                ratings: [{ goalId, rating }],
                timestamp: new Date().toISOString(),
            };

            return [...prev, newLog];
        });
    }, [setLogs, syncObservationToEngine]);

    const saveNote = useCallback((childId: string, note: string) => {
        try {
            const engine = getKramikEngine();
            const engStudentId = getEngineChildId(childId);
            if (engStudentId && note.trim()) {
                const todayStr = new Date().toISOString().slice(0, 10);
                const latestSession = [...engine.storage.db.sessions]
                    .reverse()
                    .find((s) => s.studentId === engStudentId && String(s.date || '').slice(0, 10) === todayStr);
                if (latestSession) {
                    latestSession.educatorObservation = note.trim();
                    engine.storage.save();
                }
            }
        } catch {
            // Engine unavailable; localStorage still persists
        }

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

    const todayLogs = logs.filter(
        (log) => log.timestamp.slice(0, 10) === new Date().toISOString().slice(0, 10)
    );

    return { logs, todayLogs, getTodayLog, saveRating, saveNote };
}
