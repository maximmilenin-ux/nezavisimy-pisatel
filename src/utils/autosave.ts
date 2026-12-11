export const AUTOSAVE_DRAFT_KEY = 'np_autosave_draft';
export const VERSION_HISTORY_KEY = 'np_version_history';
export const MAX_VERSIONS = 15;
export const AUTOSAVE_DEBOUNCE_MS = 1500;
export const VERSION_INTERVAL_MS = 5 * 60 * 1000; // 5 минут

export interface VersionSnapshot {
  id: string;
  timestamp: number;
  title: string;
  wordCount: number;
  content: string; // TipTap JSON строка
}

export interface DraftData {
  content: string;
  title: string;
  savedAt: number;
}

const MONTHS = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

export function formatVersionDate(timestamp: number): string {
  const d = new Date(timestamp);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function getDocumentTitle(content: string): string {
  if (!content || content.trim() === '') return 'Без названия';
  try {
    const parsed = JSON.parse(content);
    if (parsed && parsed.type === 'doc' && Array.isArray(parsed.content)) {
      const text = parsed.content
        .map((block: any) => block.content?.map((c: any) => c.text).filter(Boolean).join(''))
        .join(' ')
        .trim();
      if (text) return text.slice(0, 60);
    }
  } catch {}
  const plain = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return plain ? plain.slice(0, 60) : 'Без названия';
}

export function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export function extractPlainText(content: string): string {
  if (!content) return '';
  try {
    const parsed = JSON.parse(content);
    if (parsed && parsed.type === 'doc' && Array.isArray(parsed.content)) {
      const parts: string[] = [];
      parsed.content.forEach((block: any) => {
        if (block.content && Array.isArray(block.content)) {
          block.content.forEach((node: any) => {
            if (node.text) parts.push(node.text);
          });
        }
      });
      const text = parts.join('\n').trim();
      if (text) return text;
    }
  } catch {}
  return content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function saveDraft(content: string, title: string): void {
  try {
    const draft: DraftData = { content, title, savedAt: Date.now() };
    localStorage.setItem(AUTOSAVE_DRAFT_KEY, JSON.stringify(draft));
  } catch (e) {
    console.warn('Failed to save draft', e);
  }
}

export function loadDraft(): DraftData | null {
  try {
    const raw = localStorage.getItem(AUTOSAVE_DRAFT_KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as DraftData;
    if (!draft || !draft.content || draft.content.trim() === '') return null;
    return draft;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(AUTOSAVE_DRAFT_KEY);
  } catch {}
}

export function saveVersion(content: string): VersionSnapshot | null {
  try {
    const raw = localStorage.getItem(VERSION_HISTORY_KEY);
    let versions: VersionSnapshot[] = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(versions)) versions = [];

    const last = versions[versions.length - 1];
    if (last && last.content === content) return null; // текст не изменился

    const snapshot: VersionSnapshot = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      timestamp: Date.now(),
      title: getDocumentTitle(content),
      wordCount: countWords(content),
      content,
    };

    versions.push(snapshot);
    if (versions.length > MAX_VERSIONS) versions = versions.slice(-MAX_VERSIONS);

    localStorage.setItem(VERSION_HISTORY_KEY, JSON.stringify(versions));
    return snapshot;
  } catch (e) {
    console.warn('Failed to save version', e);
    return null;
  }
}

export function loadVersions(): VersionSnapshot[] {
  try {
    const raw = localStorage.getItem(VERSION_HISTORY_KEY);
    if (!raw) return [];
    const versions = JSON.parse(raw) as VersionSnapshot[];
    return Array.isArray(versions) ? versions : [];
  } catch {
    return [];
  }
}

export function getVersionById(id: string): VersionSnapshot | null {
  return loadVersions().find((v) => v.id === id) ?? null;
}
