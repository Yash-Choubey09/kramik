import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

export function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            className="relative w-9 h-9 rounded-full flex items-center justify-center
        transition-colors duration-200
        hover:bg-[var(--color-border)]
        focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
        >
            {theme === 'light' ? (
                <Moon size={18} strokeWidth={2} className="text-[var(--color-text-muted)]" />
            ) : (
                <Sun size={18} strokeWidth={2} className="text-[var(--color-text-muted)]" />
            )}
        </button>
    );
}
