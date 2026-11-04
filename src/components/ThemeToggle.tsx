import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

export function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            className="theme-toggle"
        >
            {theme === 'light' ? (
                <Moon size={18} strokeWidth={2} className="text-[var(--color-text-muted)]" />
            ) : (
                <Sun size={18} strokeWidth={2} className="text-[var(--color-text-muted)]" />
            )}
        </button>
    );
}
