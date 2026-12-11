import { useCallback, useEffect, useRef, useState } from 'react';
import { IS_ELECTRON_RUNTIME } from '@/utils/constants';
import {
  saveDraft, loadDraft, saveVersion, loadVersions, VersionSnapshot,
  getDocumentTitle, AUTOSAVE_DEBOUNCE_MS, VERSION_INTERVAL_MS,
} from '@/utils/autosave';

interface UseAutosaveProps {
  content: string;
  onContentRestore: (content: string, title: string) => void;
}

interface UseAutosaveReturn {
  isSaved: boolean;
  draftTitle: string;
  forceSnapshot: () => void;
  versions: VersionSnapshot[];
}

export function useAutosave({ content, onContentRestore }: UseAutosaveProps): UseAutosaveReturn {
  const [isSaved, setIsSaved] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const versionTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const restoredRef = useRef(false);
  const lastVersionContentRef = useRef(content);

  const forceSnapshot = useCallback(() => {
    if (content.trim() === '') return;
    const snapshot = saveVersion(content);
    if (snapshot) lastVersionContentRef.current = content;
  }, [content]);

  // Восстановление черновика при монтировании (один раз), если контент пуст
  useEffect(() => {
    if (restoredRef.current) return;
    const draft = loadDraft();
    if (draft && draft.content.trim() !== '') {
      restoredRef.current = true;
      onContentRestore(draft.content, draft.title);
      setDraftTitle(draft.title);
      setIsSaved(true);
    }
  }, [onContentRestore]);

  // Дебаусированное автосохранение черновика при изменении контента
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const title = getDocumentTitle(content);
      saveDraft(content, title);
      setDraftTitle(title);
      setIsSaved(true);

      if (IS_ELECTRON_RUNTIME) {
        const electronAPI = (window as unknown as {
          electronAPI?: { saveDraftBackup?: (content: string, title: string) => Promise<{ ok: boolean }> };
        }).electronAPI;
        if (electronAPI?.saveDraftBackup) {
          electronAPI.saveDraftBackup(content, title).catch(() => {});
        }
      }
    }, AUTOSAVE_DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [content]);

  // Периодические снимки версии: не чаще одного раза в 5 минут, только если текст изменился
  useEffect(() => {
    if (versionTimerRef.current) clearInterval(versionTimerRef.current);
    versionTimerRef.current = setInterval(() => {
      const snapshot = saveVersion(content);
      if (snapshot) lastVersionContentRef.current = content;
    }, VERSION_INTERVAL_MS);

    return () => {
      if (versionTimerRef.current) clearInterval(versionTimerRef.current);
    };
  }, [content]);

  return { isSaved, draftTitle, forceSnapshot, versions: loadVersions() };
}
