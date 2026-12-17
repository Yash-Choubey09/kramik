export interface KramikUser {
    id: string;
    institutionId: string;
    email: string;
    fullName: string;
    role: string;
    assignedClasses?: string[];
    assignedSubjects?: string[];
    linkedStudentIds?: string[];
    authorizedStudentIds?: string[];
}

export interface KramikSession {
    userId: string;
    fullName: string;
    email: string;
    role: string;
    institutionId: string;
    institutionName: string;
    linkedStudentIds: string[];
    authorizedStudentIds: string[];
}

export interface KramikEngine {
    storage: {
        db: {
            institutions: Array<{ id: string; name: string }>;
            users: KramikUser[];
            students: Array<Record<string, unknown> & { id: string; fullName: string; institutionId: string }>;
            learningGoals: Array<Record<string, unknown> & { id: string; studentId: string; title: string }>;
            sessions: Array<Record<string, unknown> & { id: string; studentId: string; goalId: string; date?: string; outcomes?: Array<Record<string, unknown>>; durationMinutes?: number; educatorObservation?: string }>;
        };
        save: () => void;
    };
    Auth: {
        getSession: () => KramikSession | null;
        login: (email: string, password: string) => { success: boolean; error?: string; session?: KramikSession };
        logout: () => void;
        registerSchool: (data: {
            institutionName: string;
            officialEmail: string;
            password: string;
            address: string;
            contactNumber: string;
            principalName: string;
        }) => { success: boolean; session?: KramikSession };
    };
    InstitutionManager: {
        addTeacher: (institutionId: string, data: {
            email: string;
            password: string;
            fullName: string;
            role: string;
        }) => KramikUser;
    };
    AccessController: {
        getAccessibleStudents: (user: KramikUser | null) => Array<{ id: string; fullName: string }>;
    };
    ResourceStudio: {
        getCatalog: (studentId?: string, goalId?: string) => Array<{
            id: string;
            category: string;
            title: string;
            description: string;
            format: string;
            relevanceScore: number;
            quantumRationale: string;
        }>;
    };
    QuantumEngine: {
        evaluateGoal: (goalId: string) => Record<string, unknown> & {
            error?: string;
            trajectory?: string;
            sessionQualityScore?: number;
            currentIndependenceRate?: number;
            overallIndependenceRate?: number;
            ewmaIndependence?: number;
            fadingVelocityPct?: number;
            slopePerSession?: number;
            masteryReadinessScore?: number;
            projectedSessionsToMastery?: number | null;
            confidenceBand?: 'HIGH' | 'MODERATE' | 'PRELIMINARY';
            latencyMetrics?: { mean: number; stdDev: number; trend: string };
            indicators?: Array<{ result: string; recommendation: string; requiresReview?: boolean }>;
            sessionsCount?: number;
            totalTrials?: number;
        };
        evaluateLiveSession: (trials: Array<{
            promptLevel: string;
            response: string;
            latencySeconds: number;
        }>) => {
            trialsCount: number;
            currentMeanLatency: number;
            ewmaLatency?: number;
            independentRate: number;
            independentStreak?: number;
            latestPromptLevel: string;
            intraSessionFading: string;
            liveRecommendation: string;
        };
    };
    AIInterventionAssistant: {
        generatePlan: (studentId: string, goalId: string, options?: Record<string, unknown>) => Record<string, unknown> | null;
        simulateSession: (studentId: string, goalId: string, options?: Record<string, unknown>, userId?: string) => Record<string, unknown>;
    };
}

declare global {
    interface Window {
        KramikEngine?: KramikEngine;
    }
}

export function getKramikEngine(): KramikEngine {
    if (!window.KramikEngine) {
        throw new Error('Kramik Engine has not finished loading.');
    }
    return window.KramikEngine;
}

export function getEngineChildId(childId: string): string | null {
    const engine = getKramikEngine();
    if (engine.storage.db.students.some((student) => student.id === childId)) return childId;
    const normalized = childId.replace(/^child-/, '').toLowerCase();
    return engine.storage.db.students.find((student) =>
        student.fullName.toLowerCase().startsWith(normalized)
    )?.id || null;
}

export function getEngineGoalId(childId: string, goalText: string): string | null {
    const engine = getKramikEngine();
    const engineChildId = getEngineChildId(childId);
    if (!engineChildId) return null;
    return engine.storage.db.learningGoals.find((goal) =>
        goal.studentId === engineChildId &&
        (goal.title === goalText || goal.title.toLowerCase().includes(goalText.toLowerCase()) ||
            goalText.toLowerCase().includes(goal.title.toLowerCase()))
    )?.id || engine.storage.db.learningGoals.find((goal) => goal.studentId === engineChildId)?.id || null;
}
