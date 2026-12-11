import React, { useCallback, useEffect, useState } from 'react';
import { Theme } from '@/types';
import {
  loadVersions, getVersionById, extractPlainText, formatVersionDate,
} from '@/utils/autosave';

interface VersionHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: Theme;
  onRestore: (content: string) => void;
}

export function VersionHistoryModal({ isOpen, onClose, theme, onRestore }: VersionHistoryModalProps) {
  if (!isOpen) return null;

  const isDark = theme === 'dark';
  const [versions, setVersions] = useState<{ id: string; timestamp: number; title: string; wordCount: number }[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const panelSurface = isDark
    ? 'bg-slate-900 border border-slate-700 text-slate-100'
    : theme === 'paper'
      ? 'bg-[#fdfcf7] border border-[#e8e4d9] text-slate-900'
      : 'bg-white border border-slate-200 text-slate-900';
  const itemText = isDark ? 'text-slate-300 hover:text-slate-100' : 'text-slate-700 hover:text-slate-900';
  const selectedItem = isDark ? 'bg-slate-800 text-slate-100' : 'bg-slate-100 text-slate-900';

  useEffect(() => {
    if (!isOpen) return;
    const all = loadVersions().sort((a, b) => b.timestamp - a.timestamp);
    setVersions(all);
    if (all.length > 0) setSelectedId(all[0].id);
  }, [isOpen]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const selected = versions.find((v) => v.id === selectedId) ?? null;
  const snapshot = selected ? getVersionById(selected.id) : null;

  const handleRestore = useCallback(() => {
    if (!snapshot) return;
    onRestore(snapshot.content);
    onClose();
  }, [snapshot, onRestore, onClose]);

  const previewParagraphs = snapshot ? extractPlainText(snapshot.content).split('\n').filter(Boolean) : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={handleBackdropClick}>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={(e) => e.stopPropagation()} />
      <div className={`relative z-50 w-full max-w-3xl max-h-[85dvh] flex flex-col transition-all duration-300 ${panelSurface}`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 px-4 py-3 border-b">
          <h2 className="text-lg font-serif font-bold">История версий</h2>
          <button type="button" onClick={onClose} className={`px-2 py-1 text-xs font-serif transition-colors ${itemText}`}>
            Закрыть
          </button>
        </div>
        <div className="flex flex-col md:flex-row h-full overflow-hidden">
          <div className="flex-none w-full md:w-80 border-r overflow-y-auto px-4 py-3">
            {versions.length === 0 ? (
              <p className="text-xs font-serif opacity-60 text-center mt-8">
                Сохранённых снимков ещё нет. Они появляются автоматически раз в 5 минут, если текст менялся.
              </p>
            ) : (
              <nav aria-label="История версий" className="space-y-1">
                {versions.map((v) => (
                  <button key={v.id} type="button" onClick={() => setSelectedId(v.id)} aria-pressed={selectedId === v.id} className={`flex flex-col gap-0.5 px-2 py-2 text-left rounded transition-colors ${selectedId === v.id ? selectedItem : itemText}`}>
                    <div className="flex justify-between text-xs font-serif">
                      <span>{formatVersionDate(v.timestamp)}</span>
                      <span>{v.wordCount} слов</span>
                    </div>
                    <p className="text-[11px] font-serif opacity-70 leading-relaxed line-clamp-2 mt-0.5">{v.title}</p>
                  </button>
                ))}
              </nav>
            )}
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {snapshot ? (
              <div className="space-y-3">
                <p className="text-[11px] font-serif tracking-wider uppercase opacity-60 mb-1">Фрагмент текста</p>
                <div className="prose-serif text-sm leading-relaxed">
                  {previewParagraphs.map((p, i) => <p key={i} className="mb-2">{p}</p>)}
                </div>
                <button type="button" onClick={handleRestore} className={`w-full inline-flex min-h-10 items-center justify-center px-4 py-2 text-xs font-serif transition-colors ${isDark ? 'bg-[#FAF9F6] border border-[#FAF9F6] text-[#18181B] hover:bg-white' : 'bg-[#18181B] border border-[#18181B] text-[#FAF9F6] hover:bg-[#343438]'}`}>
                  Восстановить эту версию
                </button>
                <p className="text-[10px] font-serif opacity-60 mt-2">Перед восстановлением текущий текст будет сохранён как новый снимок — откат безопасен.</p>
              </div>
            ) : (
              <p className="text-xs font-serif opacity-60 text-center mt-20">Выберите снимок из списка слева, чтобы посмотреть превью.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
