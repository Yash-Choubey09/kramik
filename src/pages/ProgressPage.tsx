import { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Printer, ChevronLeft, CalendarDays } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    ResponsiveContainer,
} from 'recharts';
import { useChildren } from '@/hooks/useChildren';
import { useLogs } from '@/hooks/useLogs';

// Map textual ratings to numbers for graphing
const RATING_VALUES = {
    not_yet: 1,
    emerging: 2,
    achieved: 3,
};

// Generate labels for the Y-Axis
const RATING_LABELS = {
    1: 'Not Yet',
    2: 'Emerging',
    3: 'Achieved',
};

export function ProgressPage() {
    const { childId } = useParams();
    const navigate = useNavigate();
    const { children } = useChildren();
    const { logs } = useLogs();
    const reducedMotion = useReducedMotion();

    const child = children.find((c) => c.id === childId);

    // Derive past 14 days of data for this child
    const chartDataGrouped = useMemo(() => {
        if (!child) return [];

        // Filter logs for this child
        const childLogs = logs
            .filter((l) => l.childId === child.id)
            .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

        // Prepare an array of goal histories
        return child.goals.map((goal) => {
            const dataPoints = childLogs.map((log) => {
                const ratingObj = log.ratings.find((r) => r.goalId === goal.id);

                // Return a shape recharts likes: { dateLabel: string, value: number }
                return {
                    dateLabel: new Date(log.timestamp).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                    }),
                    value: ratingObj ? RATING_VALUES[ratingObj.rating] : null,
                };
            });

            // Filter out days without data for this particular goal if needed, or leave nulls to break the line
            return {
                goalId: goal.id,
                goalText: goal.text,
                data: dataPoints.filter((dp) => dp.value !== null),
            };
        });
    }, [child, logs]);

    if (!child) {
        return (
            <div className="text-center py-12 text-[var(--color-text-muted)]">
                <p className="text-sm">Learner not found.</p>
                <button
                    onClick={() => navigate('/app/daily-log')}
                    className="mt-4 text-sm font-medium text-[var(--color-primary)] hover:underline focus-visible:outline-[var(--color-primary)]"
                >
                    Return to Daily Log
                </button>
            </div>
        );
    }

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="pb-8">
            {/* ── Header ── */}
            <div className="flex items-center justify-between mb-6 no-print">
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => navigate('/app/daily-log')}
                        className="p-1 -ml-1 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text)]
              hover:bg-[var(--color-border)] transition-colors
              focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                        aria-label="Back to Daily Log"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <div>
                        <h2 className="font-headline text-xl font-semibold text-[var(--color-primary)]">
                            {child.name}'s Progress
                        </h2>
                    </div>
                </div>

                <button
                    onClick={handlePrint}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius)]
            bg-[var(--color-surface)] border border-[var(--color-border)]
            text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-border)]
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]
            transition-colors"
                    aria-label="Print summary"
                >
                    <Printer size={16} />
                    Print
                </button>
            </div>

            {/* ── Print Header (Hidden on screen) ── */}
            <div className="hidden print:block mb-8 text-center border-b border-[var(--color-border)] pb-6">
                <h1 className="font-headline text-3xl font-bold mb-2">{child.name}'s Progress Report</h1>
                <p className="text-sm text-[var(--color-text-muted)] font-mono flex items-center justify-center gap-2">
                    <CalendarDays size={14} />
                    Generated on {new Date().toLocaleDateString('en-IN', {
                        year: 'numeric', month: 'long', day: 'numeric'
                    })}
                </p>
            </div>

            {/* ── Charts ── */}
            <div className="space-y-8">
                {chartDataGrouped.map((goalHistory) => (
                    <div
                        key={goalHistory.goalId}
                        className="bg-[var(--color-surface)] rounded-[var(--radius)] border border-[var(--color-border)] p-4 shadow-sm print-break-inside-avoid print:shadow-none print:border-gray-200"
                    >
                        <h3 className="font-headline text-base font-semibold text-[var(--color-text)] mb-6 leading-snug">
                            {goalHistory.goalText}
                        </h3>

                        {goalHistory.data.length === 0 ? (
                            <p className="text-sm text-[var(--color-text-muted)] text-center py-6">
                                No progress logged for this goal yet.
                            </p>
                        ) : (
                            <div className="h-48 w-full -ml-3">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart
                                        data={goalHistory.data}
                                        margin={{ top: 5, right: 10, left: 10, bottom: 0 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />
                                        <XAxis
                                            dataKey="dateLabel"
                                            tickLine={false}
                                            axisLine={false}
                                            tick={{ fill: 'var(--color-text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                                            dy={10}
                                        />
                                        <YAxis
                                            domain={[1, 3]}
                                            ticks={[1, 2, 3]}
                                            tickFormatter={(val) => RATING_LABELS[val as keyof typeof RATING_LABELS]}
                                            tickLine={false}
                                            axisLine={false}
                                            tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
                                            width={65}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="value"
                                            stroke="var(--color-primary)"
                                            strokeWidth={3}
                                            dot={{ r: 4, strokeWidth: 2, fill: 'var(--color-surface)', stroke: 'var(--color-primary)' }}
                                            activeDot={{ r: 6, fill: 'var(--color-primary)' }}
                                            isAnimationActive={!reducedMotion}
                                            animationDuration={800}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
