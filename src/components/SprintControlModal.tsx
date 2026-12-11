import { useEffect } from 'react';
import { Theme } from '@/types';

interface SprintControlModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: Theme;
  isActive: boolean;
  remainingSeconds: number;
  onStart: (minutes: number) => void;
  onStop: () => void;
}

const DURATIONS = [15, 25, 45];

export function SprintControlModal({ isOpen, onClose, theme, isActive, remainingSeconds, onStart, onStop }: SprintControlModalProps) {
  if (!isOpen) return null;

  const isDark = theme === 'dark';
  const panelSurface = isDark
    ? 'bg-slate-900 border border-slate-700 text-slate-100'
    : theme === 'paper'
      ? 'bg-[#fdfcf7] border border-[#e8e4d9] text-slate-900'
      : 'bg-white border border-slate-200 text-slate-900';
  const itemText = isDark ? 'text-slate-300 hover:text-slate-100' : 'text-slate-700 hover:text-slate-900';

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  if (isActive) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={handleBackdropClick}>
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={(e) => e.stopPropagation()} />
        <div className={`relative z-50 w-full max-w-md p-6 flex flex-col gap-4 items-center transition-all duration-300 ${panelSurface}`} onClick={(e) => e.stopPropagation()}>
          <h2 className="text-lg font-serif font-bold">Писательский спринт</h2>
          <p className="text-xs font-serif opacity-60">Спринт активен. Осталось:</p>
          <p className="text-2xl font-serif font-bold">{timeStr}</p>
          <button type="button" onClick={onStop} className={`w-full inline-flex min-h-10 items-center justify-center px-4 py-2 text-xs font-serif transition-colors ${isDark ? 'bg-[#FAF9F6] border border-[#FAF9F6] text-[#18181B] hover:bg-white' : 'bg-[#18181B] border border-[#18181B] text-[#FAF9F6] hover:bg-[#343438]'}`}>
            Остановить спринт
          </button>
          <button type="button" onClick={onClose} className={`text-left px-2 py-1 text-xs font-serif transition-colors ${isDark ? 'text-slate-400 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'}`}>
            Закрыть
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={handleBackdropClick}>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={(e) => e.stopPropagation()} />
      <div className={`relative z-50 w-full max-w-md p-6 flex flex-col gap-4 transition-all duration-300 ${panelSurface}`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 px-4 py-3 border-b">
          <h2 className="text-lg font-serif font-bold">Писательский спринт</h2>
          <button type="button" onClick={onClose} className={`px-2 py-1 text-xs font-serif transition-colors ${itemText}`}>
            Закрыть
          </button>
        </div>
        <p className="text-xs font-serif opacity-60 leading-relaxed">
          Выберите длительность спринта. В течение этого времени просто пишите, без отвлечений.
        </p>
        <div className="flex flex-wrap gap-2">
          {DURATIONS.map((m) => (
            <button key={m} type="button" onClick={() => { onStart(m); onClose(); }} className={`px-3 py-1.5 text-xs font-serif transition-colors border rounded ${isDark ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-200 text-slate-700 hover:bg-slate-100'}`}>
              {m} мин
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
