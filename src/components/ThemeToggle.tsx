import { Theme } from '@/types';

interface ThemeToggleProps {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  className?: string;
}

const THEME_LABELS: Record<Theme, string> = {
  light: 'Светлая',
  paper: 'Бумажная',
  dark: 'Темная',
};



export function ThemeToggle({
  theme,
  onThemeChange,
  className = 'flex flex-col gap-2',
}: ThemeToggleProps) {
  const themes: Theme[] = ['light', 'paper', 'dark'];

  return (
    <div className={className}>
      {themes.map((t) => (
        <button
          key={t}
          type="button"
          onClick={() => onThemeChange(t)}
          className={`text-left px-2 py-1 text-sm font-serif transition-colors duration-200 ${
            theme === t
              ? theme === 'dark'
                ? 'text-white border-b-2 border-white pb-1'
                : 'text-slate-900 border-b-2 border-slate-900 pb-1'
              : theme === 'dark'
                ? 'text-slate-500 hover:text-slate-300'
                : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          {THEME_LABELS[t]}
        </button>
      ))}
    </div>
  );
}