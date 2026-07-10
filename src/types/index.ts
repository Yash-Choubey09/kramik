export type Rating = 'not_yet' | 'emerging' | 'achieved';

export interface Goal {
    id: string;
    text: string;
}

export interface Child {
    id: string;
    name: string;
    age?: number;
    goals: Goal[];
    strengths?: string[];
    challenges?: string[];
}

export interface GoalRating {
    goalId: string;
    rating: Rating;
}

export interface LogEntry {
    id: string;
    childId: string;
    ratings: GoalRating[];
    note?: string;
    timestamp: string;
}
