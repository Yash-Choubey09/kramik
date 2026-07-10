import { motion, useReducedMotion } from 'framer-motion';

interface ProgressTrailProps {
    /** 0 to 1 */
    progress: number;
}

export function ProgressTrail({ progress }: ProgressTrailProps) {
    const reducedMotion = useReducedMotion();
    const clampedProgress = Math.min(1, Math.max(0, progress));

    return (
        <div
            className="w-full h-1.5 rounded-full bg-[var(--color-border)] overflow-hidden"
            role="progressbar"
            aria-valuenow={Math.round(clampedProgress * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Goal completion progress"
        >
            <motion.div
                className="h-full rounded-full"
                style={{
                    background:
                        clampedProgress < 1
                            ? 'var(--color-primary)'
                            : 'var(--color-success)',
                }}
                initial={{ width: 0 }}
                animate={{ width: `${clampedProgress * 100}%` }}
                transition={
                    reducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 180, damping: 22 }
                }
            />
        </div>
    );
}
