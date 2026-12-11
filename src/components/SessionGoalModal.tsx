import React, { useCallback, useEffect, useState } from 'react';
import { Theme } from '@/types';

interface SessionGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: Theme;
  onSetGoal: (targetWords: number) => void;
  onReset: () => void;
}

const PRESETS = [300, 500, 1000, 1500];

export function SessionGoalModal({ isOpen, onClose, theme, onSetGoal, onReset }: SessionGoalModalProps) {
  if (!isOpen) return null;

  const isDark = theme === 'dark';
  const [customValue, setCustomValue] = useState('');

  const panelSurface = isDark
    ? 'bg-slate-900 border border-slate-700 text-slate-100'
    : theme === 'paper'
      ? 'bg-[#fdfcf7] border border-[#e8e4d9] text-slate-900'
      : 'bg-white border border-slate-200 text-slate-900';
  const itemText = isDark ? 'text-slate-300 hover:text-slate-100' : 'text-slate-700 hover:text-slate-900';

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

  const handlePreset = useCallback((value: number) => {
    onSetGoal(value);
    onClose();
  }, [onSetGoal, onClose]);

  const handleCustom = useCallback(() => {
    const n = parseInt(customValue, 10);
    if (!isNaN(n) && n > 0) {
      onSetGoal(n);
      onClose();
    }
  }, [customValue, onSetGoal, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={handleBackdropClick}>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={(e) => e.stopPropagation()} />
      <div className={`relative z-50 w-full max-w-md p-6 flex flex-col gap-4 transition-all duration-300 ${panelSurface}`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 px-4 py-3 border-b">
          <h2 className="text-lg font-serif font-bold">Цель на сессию</h2>
          <button type="button" onClick={onClose} className={`px-2 py-1 text-xs font-serif transition-colors ${itemText}`}>
            Закрыть
          </button>
        </div>
        <p className="text-xs font-serif opacity-60 leading-relaxed">
          Сколько слов вы хотите написать за эту сессию? Прогресс считается с момента установки цели.
        </p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button key={p} type="button" onClick={() => handlePreset(p)} className={`px-3 py-1.5 text-xs font-serif transition-colors border rounded ${isDark ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-200 text-slate-700 hover:bg-slate-100'}`}>
              {p} слов
            </button>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2">
          <input
            type="number"
            min="1"
            value={customValue}
            onChange={(e) => setCustomValue(e.target.value.replace(/\D/g, ''))}
            placeholder="своё число"
            className={`flex-1 px-2 py-1.5 text-xs font-serif border rounded transition-colors ${isDark ? 'bg-slate-800 border-slate-600 text-slate-100' : 'bg-white border-slate-300 text-slate-900'}`}
          />
          <button type="button" onClick={handleCustom} className={`px-3 py-1.5 text-xs font-serif transition-colors ${isDark ? 'bg-[#FAF9F6] border border-[#FAF9F6] text-[#18181B] hover:bg-white' : 'bg-[#18181B] border border-[#18181B] text-[#FAF9F6] hover:bg-[#343438]'}`}>
            Установить
          </button>
        </div>
        <button type="button" onClick={() => { onReset(); onClose(); }} className={`text-left px-2 py-1 text-xs font-serif transition-colors ${isDark ? 'text-slate-400 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'}`}>
          Сбросить цель
        </button>
      </div>
    </div>
  );
}
