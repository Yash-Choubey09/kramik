import type { LogEntry, Rating } from '@/types';

// Utility to generate a date N days ago
function dateDaysAgo(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString();
}

// Generate some history for Aarav
// Goals: 'goal-aarav-1', 'goal-aarav-2', 'goal-aarav-3'
const aaravLogs: LogEntry[] = Array.from({ length: 14 }).map((_, i) => ({
    id: `log-seed-aarav-${i}`,
    childId: 'child-aarav',
    timestamp: dateDaysAgo(14 - i),
    note: i % 4 === 0 ? 'Good session today' : undefined,
    ratings: [
        { goalId: 'goal-aarav-1', rating: (i < 4 ? 'not_yet' : i < 10 ? 'emerging' : 'achieved') as Rating },
        { goalId: 'goal-aarav-2', rating: (i < 8 ? 'emerging' : 'achieved') as Rating },
        { goalId: 'goal-aarav-3', rating: (i < 12 ? 'not_yet' : 'emerging') as Rating },
    ]
}));

// Generate some history for Meher
// Goals: 'goal-meher-1', 'goal-meher-2', 'goal-meher-3'
const meherLogs: LogEntry[] = Array.from({ length: 14 }).map((_, i) => ({
    id: `log-seed-meher-${i}`,
    childId: 'child-meher',
    timestamp: dateDaysAgo(14 - i),
    note: i === 5 ? 'Struggled with loud noises.' : undefined,
    ratings: [
        { goalId: 'goal-meher-1', rating: 'achieved' as Rating }, // Consistently achieved
        { goalId: 'goal-meher-2', rating: (i < 6 ? 'emerging' : 'achieved') as Rating },
        { goalId: 'goal-meher-3', rating: (i < 10 ? 'not_yet' : 'emerging') as Rating },
    ]
}));

// Generate some history for Ishaan
// Goals: 'goal-ishaan-1', 'goal-ishaan-2', 'goal-ishaan-3'
const ishaanLogs: LogEntry[] = Array.from({ length: 7 }).map((_, i) => ({
    id: `log-seed-ishaan-${i}`,
    childId: 'child-ishaan',
    timestamp: dateDaysAgo(7 - i),
    ratings: [
        { goalId: 'goal-ishaan-1', rating: (i < 2 ? 'not_yet' : i < 5 ? 'emerging' : 'achieved') as Rating },
        { goalId: 'goal-ishaan-2', rating: 'emerging' as Rating },
        { goalId: 'goal-ishaan-3', rating: (i < 4 ? 'not_yet' : 'emerging') as Rating },
    ]
}));

export const seedLogs: LogEntry[] = [...aaravLogs, ...meherLogs, ...ishaanLogs];
