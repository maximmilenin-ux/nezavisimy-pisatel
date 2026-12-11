import React, { useCallback, useEffect } from 'react';
import { Theme } from '@/types';

interface GoalReachedNotificationProps {
  isOpen: boolean;
  onClose: () => void;
  theme: Theme;
  targetWords: number;
}

export function GoalReachedNotification({ isOpen, onClose, theme, targetWords }: GoalReachedNotificationProps) {
  const isDark = theme === 'dark';
  const panelSurface = isDark
    ? 'bg-slate-900 border border-slate-700 text-slate-100'
    : theme === 'paper'
      ? 'bg-[#fdfcf7] border border-[#e8e4d9] text-slate-900'
      : 'bg-white border border-slate-200 text-slate-900';

  if (!isOpen) return null;

  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  }, [onClose]);

  useEffect(() => {
    const timer = setTimeout(() => onClose(), 4000);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 flex justify-center" onClick={handleBackdropClick}>
      <div className={`relative z-50 px-4 py-2 text-xs font-serif transition-all duration-300 ${panelSurface}`} onClick={(e) => e.stopPropagation()}>
        Цель на сессию достигнута · {targetWords.toLocaleString('ru-RU')} слов
      </div>
    </div>
  );
}
