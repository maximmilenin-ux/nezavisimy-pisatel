import { useState, useCallback, useEffect } from 'react';
import { EditorState, STORAGE_KEY, DEFAULT_STATE } from '@/types';

function isTipTapJson(value: string): boolean {
  try {
    const parsed = JSON.parse(value);
    return (
      parsed &&
      typeof parsed === 'object' &&
      !Array.isArray(parsed) &&
      (parsed.type === 'doc' || (Array.isArray(parsed.content) && parsed.type !== undefined))
    );
  } catch {
    return false;
  }
}

function plainTextToTipTapJson(text: string): string {
  if (!text || text.trim() === '') {
    return JSON.stringify({ type: 'doc', content: [] });
  }
  const paragraphs = text.split(/\n+/).map((p) => ({
    type: 'paragraph',
    content: [{ type: 'text', text: p }],
  }));
  return JSON.stringify({ type: 'doc', content: paragraphs });
}

export function useLocalStorage() {
  const [state, setState] = useState<EditorState>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        let content = parsed.content ?? '';
        let theme = parsed.theme ?? DEFAULT_STATE.theme;
        let paragraphSpacing = parsed.paragraphSpacing ?? DEFAULT_STATE.paragraphSpacing;
        let focusMode = parsed.focusMode ?? DEFAULT_STATE.focusMode;
        let typewriterMode =
          typeof parsed.typewriterMode === 'boolean'
            ? parsed.typewriterMode
            : DEFAULT_STATE.typewriterMode;

        // Миграция: если лежит обычный текст (не TipTap JSON), оборачиваем в абзацы
        if (typeof parsed.content === 'string' && !isTipTapJson(parsed.content)) {
          content = plainTextToTipTapJson(parsed.content);
        } else if (typeof parsed === 'string') {
          // Старый формат: весь localStorage — это просто строка текста
          content = plainTextToTipTapJson(parsed);
        }

        return {
          ...DEFAULT_STATE,
          content,
          theme,
          paragraphSpacing,
          focusMode,
          typewriterMode,
        };
      }
    } catch (e) {
      console.warn('Failed to load from localStorage', e);
    }
    return DEFAULT_STATE;
  });

  const save = useCallback((newState: Partial<EditorState>) => {
    setState((prev) => {
      const next = { ...prev, ...newState };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (e) {
        console.warn('Failed to save to localStorage', e);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState((prev) => ({ ...prev, ...JSON.parse(e.newValue) }));
        } catch (err) {
          console.warn('Failed to parse storage event', err);
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return { state, save };
}