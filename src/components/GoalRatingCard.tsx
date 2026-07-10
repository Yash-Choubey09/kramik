import { motion, useReducedMotion } from 'framer-motion';
import { XCircle, Sprout, CheckCircle2 } from 'lucide-react';
import type { Rating } from '@/types';

interface GoalRatingCardProps {
    goalText: string;
    currentRating?: Rating;
    onRate: (rating: Rating) => void;
}

const ratingOptions: { value: Rating; label: string; icon: typeof XCircle; color: string; bgActive: string }[] = [
    {
        value: 'not_yet',
        label: 'Not Yet',
        icon: XCircle,
        color: 'var(--color-danger)',
        bgActive: 'rgba(192, 86, 78, 0.12)',
    },
    {
        value: 'emerging',
        label: 'Emerging',
        icon: Sprout,
        color: 'var(--color-emerging)',
        bgActive: 'rgba(232, 163, 61, 0.12)',
    },
    {
        value: 'achieved',
        label: 'Achieved',
        icon: CheckCircle2,
        color: 'var(--color-success)',
        bgActive: 'rgba(127, 163, 122, 0.12)',
    },
];

export function GoalRatingCard({ goalText, currentRating, onRate }: GoalRatingCardProps) {
    const reducedMotion = useReducedMotion();

    return (
        <motion.div
            layout
            initial={reducedMotion ? {} : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reducedMotion ? { duration: 0 } : { duration: 0.25 }}
            className="bg-[var(--color-surface)] rounded-[var(--radius)] border border-[var(--color-border)] p-4 shadow-sm"
        >
            <p className="text-sm font-medium text-[var(--color-text)] mb-3 leading-snug">
                {goalText}
            </p>

            <div className="flex gap-2" role="radiogroup" aria-label={`Rating for: ${goalText}`}>
                {ratingOptions.map(({ value, label, icon: Icon, color, bgActive }) => {
                    const isSelected = currentRating === value;
                    return (
                        <button
                            key={value}
                            role="radio"
                            aria-checked={isSelected}
                            aria-label={label}
                            onClick={() => onRate(value)}
                            className={`
                flex-1 flex flex-col items-center gap-1 py-2.5 px-1 rounded-lg
                text-xs font-medium transition-all duration-150
                focus-visible:outline-2 focus-visible:outline-offset-2
                ${isSelected
                                    ? 'ring-2 scale-[1.02]'
                                    : 'hover:bg-[var(--color-border)] hover:scale-[1.01]'
                                }
              `}
                            style={{
                                color: isSelected ? color : 'var(--color-text-muted)',
                                backgroundColor: isSelected ? bgActive : 'transparent',
                                ringColor: isSelected ? color : undefined,
                                outlineColor: 'var(--color-primary)',
                                // Use Tailwind ring with CSS var
                                ...(isSelected ? { '--tw-ring-color': color } as React.CSSProperties : {}),
                            }}
                        >
                            <Icon
                                size={22}
                                strokeWidth={isSelected ? 2.5 : 1.8}
                            />
                            <span>{label}</span>
                        </button>
                    );
                })}
            </div>
        </motion.div>
    );
}
