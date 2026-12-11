import { useCallback, useEffect, useRef } from 'react';
import { Theme } from '@/types';
import { typewriterSound } from '@/utils/typewriterSound';

interface SprintResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: Theme;
  wordsWritten: number;
  durationMinutes: number;
  onAnotherSprint: (minutes: number) => void;
}

export function SprintResultModal({ isOpen, onClose, theme, wordsWritten, durationMinutes, onAnotherSprint }: SprintResultModalProps) {
  const isDark = theme === 'dark';
  const soundPlayedRef = useRef(false);
  const panelSurface = isDark
    ? 'bg-slate-900 border border-slate-700 text-slate-100'
    : theme === 'paper'
      ? 'bg-[#fdfcf7] border border-[#e8e4d9] text-slate-900'
      : 'bg-white border border-slate-200 text-slate-900';
  if (!isOpen) return null;

  const playBell = useCallback(() => {
    if (typewriterSound.isEnabled()) {
      typewriterSound.playEnter();
      return;
    }
    try {
      const Ctx = (window.AudioContext || (window as any).webkitAudioContext);
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!isOpen || soundPlayedRef.current) return;
    playBell();
    soundPlayedRef.current = true;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      soundPlayedRef.current = false;
    };
  }, [isOpen, playBell, onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={handleBackdropClick}>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={(e) => e.stopPropagation()} />
      <div className={`relative z-50 w-full max-w-md p-6 flex flex-col gap-4 items-center transition-all duration-300 ${panelSurface}`} onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-serif font-bold">Спринт завершён</h2>
        <p className="text-xs font-serif opacity-60">
          Написано {wordsWritten} слов за {Math.round(durationMinutes)} мин.
        </p>
        <button type="button" onClick={() => onAnotherSprint(durationMinutes)} className={`w-full inline-flex min-h-10 items-center justify-center px-4 py-2 text-xs font-serif transition-colors ${isDark ? 'bg-[#FAF9F6] border border-[#FAF9F6] text-[#18181B] hover:bg-white' : 'bg-[#18181B] border border-[#18181B] text-[#FAF9F6] hover:bg-[#343438]'}`}>
          Ещё один спринт
        </button>
        <button type="button" onClick={onClose} className={`text-left px-2 py-1 text-xs font-serif transition-colors ${isDark ? 'text-slate-400 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'}`}>
          Закрыть
        </button>
      </div>
    </div>
  );
}
