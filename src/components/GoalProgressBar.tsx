import { Theme, THEMES } from '@/types';

interface GoalProgressBarProps {
  progress: number;
  active: boolean;
  theme: Theme;
}

export function GoalProgressBar({ progress, active, theme }: GoalProgressBarProps) {
  if (!active) return null;
  const color = THEMES[theme].text;
  return (
    <div
      className="fixed top-0 left-0 h-[1px] z-50"
      style={{
        width: `${Math.min(100, Math.max(0, progress))}%`,
        backgroundColor: color,
        opacity: 0.45,
      }}
    />
  );
}
