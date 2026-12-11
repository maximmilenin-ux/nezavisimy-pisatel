import { Theme, THEMES } from '@/types';

interface QuietStatsProps {
  wordCount: number;
  charCount: number;
  charCountNoSpaces: number;
  theme: Theme;
  isVisible: boolean;
  isSaved?: boolean;
  goalActive?: boolean;
  goalWritten?: number;
  goalTarget?: number;
  sprintActive?: boolean;
  sprintRemainingSeconds?: number;
  proofreadingActive?: boolean;
  proofreadingRepetitionCount?: number;
}

const formatNumber = (n: number) => n.toLocaleString('ru-RU');

const formatTime = (totalSeconds: number) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export function QuietStats({
  wordCount,
  charCount,
  charCountNoSpaces,
  theme,
  isVisible,
  isSaved,
  goalActive,
  goalWritten,
  goalTarget,
  sprintActive,
  sprintRemainingSeconds,
  proofreadingActive,
  proofreadingRepetitionCount,
}: QuietStatsProps) {
  const muted = THEMES[theme].muted;
  const authorSheets = (charCount / 40000).toFixed(2);
  const readingMinutes = Math.ceil(wordCount / 180);

  return (
    <div className="fixed left-0 bottom-0 right-0 z-40 flex justify-center pointer-events-none">
      <div
        className="text-[11px] font-serif leading-none whitespace-nowrap transition-opacity duration-500 ease-in-out"
        style={{
          color: muted,
          opacity: isVisible ? 0.85 : 0.15,
          paddingBottom: 14,
        }}
      >
        {formatNumber(wordCount)} слов
        <span className="mx-1">·</span>
        {formatNumber(charCount)} знаков ({formatNumber(charCountNoSpaces)} без пробелов)
        <span className="mx-1">·</span>
        {authorSheets} а.л.
        <span className="mx-1">·</span>
        {readingMinutes} мин чтения
        {isSaved ? <span className="mx-1">· сохранено</span> : null}
        {goalActive && goalTarget && goalTarget > 0 ? <span className="mx-1">· цель {goalWritten ?? 0}/{goalTarget}</span> : null}
        {sprintActive ? <span className="mx-1">· спринт {formatTime(sprintRemainingSeconds ?? 0)}</span> : null}
        {proofreadingActive ? <span className="mx-1">· повторы: {proofreadingRepetitionCount ?? 0}</span> : null}
      </div>
    </div>
  );
}
