import React, { useEffect, useRef } from 'react';
import { Theme, ParagraphSpacing } from '@/types';
import { ThemeToggle } from './ThemeToggle';
import { APP_TITLE, IS_ELECTRON_RUNTIME, WINDOWS_DOWNLOAD_URL } from '@/utils/constants';
import { exportToDocx } from '@/utils/docxExport';
import { exportToPdf } from '@/utils/pdfExport';
import { exportToFb2 } from '@/utils/ebookExport';
import { exportToEpub } from '@/utils/ebookExport';

const SPACING_LABELS: Record<ParagraphSpacing, string> = {
  tight: 'Плотно',
  normal: 'Норма',
  airy: 'Воздух',
};

interface LeftPanelProps {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  paragraphSpacing: ParagraphSpacing;
  onParagraphSpacingChange: (spacing: ParagraphSpacing) => void;
  focusMode: boolean;
  onFocusModeChange: (focusMode: boolean) => void;
  typewriterMode: boolean;
  onTypewriterModeChange: (typewriterMode: boolean) => void;
  isOpen: boolean;
  onClose: () => void;
  editorRef: React.MutableRefObject<any> | null;
  isPro: boolean;
  onOpenProModal: () => void;
  onOpenHome: () => void;
  fontFamily: 'serif' | 'sans' | 'mono' | null;
  isFullscreen: boolean;
  onToggleFullscreen: () => Promise<void>;
  onOpenVersionHistory: () => void;
  onForceSnapshot: () => void;
  onOpenSessionGoal: () => void;
  onOpenSprint: () => void;
  onOpenHelp: () => void;
  goalActive: boolean;
  goalProgress: number;
  sprintActive: boolean;
}

export function LeftPanel({
  theme,
  onThemeChange,
  paragraphSpacing,
  onParagraphSpacingChange,
  focusMode,
  onFocusModeChange,
  typewriterMode,
  onTypewriterModeChange,
  isOpen,
  onClose,
  editorRef,
  isPro,
  onOpenProModal,
  onOpenHome,
  fontFamily,
  isFullscreen,
  onToggleFullscreen,
  onOpenVersionHistory,
  onForceSnapshot,
  onOpenSessionGoal,
  onOpenSprint,
  onOpenHelp,
  goalActive,
  goalProgress,
  sprintActive,
}: LeftPanelProps) {
  const spacings: ParagraphSpacing[] = ['tight', 'normal', 'airy'];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  const editor = editorRef?.current ?? null;

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node) || panelRef.current?.contains(event.target)) return;
      if (event.target instanceof Element && event.target.closest('[data-menu-trigger]')) return;
      onClose();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const panelSurface =
    theme === 'dark'
      ? 'border-slate-700 bg-slate-950/95 text-slate-100'
      : theme === 'paper'
        ? 'border-[#e8e4d9] bg-[#fbf9f4]/95 text-slate-900'
        : 'border-slate-200 bg-white/95 text-slate-900';
  const sectionLabel = `text-[10px] font-serif tracking-wider uppercase opacity-60 ${
    theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
  }`;
  const itemText = theme === 'dark'
    ? 'text-slate-300 hover:text-slate-100'
    : 'text-slate-700 hover:text-slate-900';
  const selectedItem = theme === 'dark'
    ? 'text-white border-b-2 border-white'
    : 'text-slate-900 border-b-2 border-slate-900';
  const itemClass = `text-left px-2 py-1 text-sm font-serif transition-colors ${itemText}`;
  const toggleClass = `flex w-full items-center justify-between ${itemClass}`;

  const handleNew = () => {
    if (!editor) return;
    if (window.confirm('Создать новый документ? Текущий текст будет очищен.')) {
      editor.commands.clearContent();
    }
  };

  const handleOpen = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!editor) return;
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    // Перед открытием файла с диска сохраняем текущий текст как снимок версии,
    // чтобы случайно не затереть несохранённую работу
    onForceSnapshot();
    reader.onload = (event) => {
      const text = (event.target?.result as string) ?? '';
      const html = text.split('\n').map((line) => `<p>${escapeHtml(line)}</p>`).join('');
      editor.commands.setContent(html);
    };
    reader.readAsText(file);
  };

  const handleSaveTxt = () => {
    if (!editor) return;
    const text = editor.getText();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Независимый писатель.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const escapeHtml = (text: string) =>
    text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const handleSaveMd = () => {
    if (!editor) return;
    const html = editor.getHTML();
    const doc = new DOMParser().parseFromString(html, 'text/html');

    const toMarkdown = (node: Node): string => {
      switch (node.nodeName) {
        case '#text':
          return node.textContent ?? '';
        case 'H1':
          return '# ' + (node.textContent ?? '') + '\n\n';
        case 'H2':
          return '## ' + (node.textContent ?? '') + '\n\n';
        case 'H3':
          return '### ' + (node.textContent ?? '') + '\n\n';
        case 'STRONG':
        case 'B':
          return '**' + Array.from(node.childNodes).map(toMarkdown).join('') + '**';
        case 'EM':
        case 'I':
          return '*' + Array.from(node.childNodes).map(toMarkdown).join('') + '*';
        case 'BLOCKQUOTE':
          return '> ' + (node.textContent ?? '').trim() + '\n\n';
        case 'P':
          return Array.from(node.childNodes).map(toMarkdown).join('') + '\n\n';
        case 'BR':
          return '\n';
        default:
          return Array.from(node.childNodes).map(toMarkdown).join('');
      }
    };

    let markdown = toMarkdown(doc.body).trim();

    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Независимый писатель.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSaveDocx = () => {
    if (!editor) return;
    const json = editor.getJSON();
    const docTitle = editor.getText().trim().split('\n')[0] || 'document';
    exportToDocx(JSON.stringify(json), docTitle);
  };

  const handleSavePdf = async () => {
    if (!editor) return;
    const json = editor.getJSON();
    const docTitle = editor.getText().trim().split('\n')[0] || 'document';
    await exportToPdf(JSON.stringify(json), paragraphSpacing, docTitle, fontFamily);
  };

  const handleSaveFb2 = () => {
    if (!editor) return;
    const docTitle = editor.getText().trim().split('\n')[0] || 'document';
    exportToFb2(editor, docTitle);
  };

  const handleSaveEpub = async () => {
    if (!editor) return;
    const docTitle = editor.getText().trim().split('\n')[0] || 'document';
    await exportToEpub(editor, docTitle);
  };

  return (
    <aside
      ref={panelRef}
      id="left-menu-panel"
      aria-label="Меню документа"
      aria-hidden={!isOpen}
      className={`fixed left-4 top-[4.25rem] z-40 flex max-h-[calc(100dvh-5rem)] w-[calc(100vw-2rem)] max-w-sm flex-col gap-4 overflow-y-auto rounded-md border p-4 shadow-lg backdrop-blur-md transition-all duration-200 sm:left-6 ${panelSurface} ${
        isOpen
          ? 'visible translate-y-0 opacity-100'
          : 'invisible pointer-events-none -translate-y-2 opacity-0'
      }`}
    >
      <header className="flex flex-col gap-1">
        {!IS_ELECTRON_RUNTIME ? (
          <button
            type="button"
            onClick={onOpenHome}
            className="text-left text-xs font-serif tracking-wider uppercase opacity-60 transition-opacity hover:opacity-100"
          >
            О проекте
          </button>
        ) : (
          <span className="text-xs font-serif tracking-wider uppercase opacity-50">{APP_TITLE}</span>
        )}
      </header>

      <section className={`flex flex-col gap-2 border-t pt-3 ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200/80'}`}>
        <span className={sectionLabel}>Документ</span>
        <div className="flex gap-2">
          <button type="button" onClick={handleNew} className={`${itemClass} flex-1`}>
            Новый
          </button>
          <button type="button" onClick={handleOpen} className={`${itemClass} flex-1`}>
            Открыть
          </button>
        </div>
        <div className="flex flex-wrap items-baseline gap-1">
          <span className={`px-2 py-1 text-sm font-serif opacity-60 ${itemText}`}>Сохранить</span>
          <button type="button" onClick={handleSaveTxt} className={itemClass}>.txt</button>
          <span className="text-sm opacity-40">·</span>
          <button type="button" onClick={handleSaveMd} className={itemClass}>.md</button>
          <span className="text-sm opacity-40">·</span>
          <button
            type="button"
            onClick={() => (isPro ? handleSaveDocx() : onOpenProModal())}
            className={itemClass}
          >
            .docx <span className="ml-1 text-[10px] opacity-60">Pro</span>
          </button>
          <span className="text-sm opacity-40">·</span>
          <button
            type="button"
            onClick={() => (isPro ? handleSavePdf() : onOpenProModal())}
            className={itemClass}
          >
            .pdf <span className="ml-1 text-[10px] opacity-60">Pro</span>
          </button>
          <span className="text-sm opacity-40">·</span>
          <button
            type="button"
            onClick={() => (isPro ? handleSaveEpub() : onOpenProModal())}
            className={itemClass}
          >
            .epub <span className="ml-1 text-[10px] opacity-60">Pro</span>
          </button>
          <span className="text-sm opacity-40">·</span>
          <button
            type="button"
            onClick={() => (isPro ? handleSaveFb2() : onOpenProModal())}
            className={itemClass}
          >
            .fb2 <span className="ml-1 text-[10px] opacity-60">Pro</span>
          </button>
        </div>
        <input
          type="file"
          accept=".txt,.md"
          className="hidden"
          ref={fileInputRef}
          onChange={handleFileChange}
        />
        <button
          type="button"
          onClick={onOpenVersionHistory}
          className={`border-t pt-3 ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200/80'} ${itemClass} w-full`}
        >
          История версий
        </button>
      </section>

      <section className={`flex flex-col gap-2 border-t pt-3 ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200/80'}`}>
        <span className={sectionLabel}>Оформление</span>
        <ThemeToggle
          theme={theme}
          onThemeChange={onThemeChange}
          className="flex flex-wrap gap-1"
        />
        <span className={`${sectionLabel} mt-1`}>Интервал</span>
        <div className="flex flex-wrap gap-1">
          {spacings.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onParagraphSpacingChange(s)}
              aria-pressed={paragraphSpacing === s}
              className={`${itemClass} ${
                paragraphSpacing === s
                  ? `${selectedItem} pb-1`
                  : ''
              }`}
            >
              {SPACING_LABELS[s]}
            </button>
          ))}
        </div>
      </section>

      <section className={`flex flex-col gap-1 border-t pt-3 ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200/80'}`}>
        <span className={`${sectionLabel} mb-1`}>Режимы</span>
        <button
          type="button"
          onClick={() => onFocusModeChange(!focusMode)}
          aria-pressed={focusMode}
          className={`${toggleClass} ${focusMode ? `${selectedItem} pb-1` : ''}`}
        >
          <span>Режим фокуса</span>
          <span>{focusMode ? 'Вкл' : 'Выкл'}</span>
        </button>
        <button
          type="button"
          onClick={() => onTypewriterModeChange(!typewriterMode)}
          aria-pressed={typewriterMode}
          className={`${toggleClass} ${typewriterMode ? `${selectedItem} pb-1` : ''}`}
        >
          <span>Печатная машинка</span>
          <span>{typewriterMode ? 'Вкл' : 'Выкл'}</span>
        </button>
        <button
          type="button"
          onClick={() => void onToggleFullscreen()}
          aria-pressed={isFullscreen}
          className={`${toggleClass} ${isFullscreen ? `${selectedItem} pb-1` : ''}`}
        >
          <span>Во весь экран</span>
          <span>{isFullscreen ? 'Вкл' : 'Выкл'}</span>
        </button>
      </section>

      <section className={`flex flex-col gap-1 border-t pt-3 ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200/80'}`}>
        <span className={`${sectionLabel} mb-1`}>Цели</span>
        <button
          type="button"
          onClick={onOpenSessionGoal}
          aria-pressed={goalActive}
          className={`${toggleClass} ${goalActive ? `${selectedItem} pb-1` : ''}`}
        >
          <span>Цель на сессию</span>
          <span>{goalActive ? `${Math.round(goalProgress)}%` : '—'}</span>
        </button>
        <button
          type="button"
          onClick={onOpenSprint}
          aria-pressed={sprintActive}
          className={`${toggleClass} ${sprintActive ? `${selectedItem} pb-1` : ''}`}
        >
          <span>Писательский спринт</span>
          <span>{sprintActive ? 'Активен' : '—'}</span>
        </button>
      </section>

      {!IS_ELECTRON_RUNTIME && (
        <a
          href={WINDOWS_DOWNLOAD_URL}
          download
          className={`border-t pt-3 ${
            theme === 'dark' ? 'border-slate-700' : 'border-slate-200/80'
          } ${itemClass}`}
        >
          Скачать для Windows (.exe)
        </a>
      )}

      <section className={`flex flex-col gap-1 border-t pt-3 ${
        theme === 'dark' ? 'border-slate-700' : 'border-slate-200/80'
      }`}>
        <button
          type="button"
          onClick={onOpenHelp}
          className={`${toggleClass}`}
        >
          <span>Справка и FAQ</span>
          <span>—</span>
        </button>
      </section>
    </aside>
  );
}