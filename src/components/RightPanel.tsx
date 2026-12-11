import { useCallback, useEffect, useRef, useState } from 'react';
import type { Editor as TiptapEditor } from '@tiptap/react';
import { Theme } from '@/types';

type FontFamily = 'serif' | 'sans' | 'mono';
type TextAlign = 'left' | 'center' | 'right' | 'justify';
type Popover = 'tools' | 'contents' | null;

interface HeadingEntry {
  position: number;
  level: 1 | 2 | 3;
  text: string;
}

interface RightPanelProps {
  theme: Theme;
  isPro: boolean;
  onOpenProModal: () => void;
  isVisible: boolean;
  editor: TiptapEditor | null;
  fontFamily: FontFamily | null;
  onFontFamilyChange: (font: FontFamily) => void;
  onTextAlign: (align: TextAlign) => void;
  isSoundEnabled: boolean;
  onSoundToggle: () => void;
  onTypograf: () => void;
  typografStatus: null | 'ready';
  proofreadingEnabled: boolean;
  onToggleProofreading: () => void;
}

const FONT_OPTIONS: Array<{ value: FontFamily; label: string }> = [
  { value: 'serif', label: 'Антиква' },
  { value: 'sans', label: 'Гротеск' },
  { value: 'mono', label: 'Моно' },
];

const ALIGN_OPTIONS: Array<{ value: TextAlign; label: string }> = [
  { value: 'left', label: 'Слева' },
  { value: 'center', label: 'По центру' },
  { value: 'right', label: 'Справа' },
  { value: 'justify', label: 'По ширине' },
];

export function RightPanel({
  theme,
  isPro,
  onOpenProModal,
  isVisible,
  editor,
  fontFamily,
  onFontFamilyChange,
  onTextAlign,
  isSoundEnabled,
  onSoundToggle,
  onTypograf,
  typografStatus,
  proofreadingEnabled,
  onToggleProofreading,
}: RightPanelProps) {
  const isDark = theme === 'dark';
  const [openPopover, setOpenPopover] = useState<Popover>(null);
  const [headings, setHeadings] = useState<HeadingEntry[]>([]);
  const toolsRef = useRef<HTMLDivElement>(null);
  const contentsRef = useRef<HTMLDivElement>(null);

  const buttonBase =
    'text-left px-2 py-1 text-sm font-serif transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2';
  const buttonText = isDark
    ? 'text-slate-300 hover:text-slate-100 focus-visible:outline-slate-300'
    : 'text-slate-700 hover:text-slate-900 focus-visible:outline-slate-700';
  const sectionLabel = `text-[10px] font-serif tracking-wider uppercase ${
    isDark ? 'text-slate-400' : 'text-slate-500'
  } opacity-80`;
  const panelSurface = isDark
    ? 'bg-slate-950/95 border-slate-700 text-slate-100'
    : theme === 'paper'
      ? 'bg-[#fbf9f4]/95 border-[#e8e4d9] text-slate-900'
      : 'bg-white/95 border-slate-200 text-slate-900';
  const panelClass =
    `absolute right-0 top-full z-[60] mt-2 max-h-[calc(100vh-7rem)] w-60 overflow-y-auto rounded-md border p-3 shadow-lg backdrop-blur-md ${panelSurface}`;

  const updateHeadings = useCallback(() => {
    if (!editor) {
      setHeadings([]);
      return;
    }

    const nextHeadings: HeadingEntry[] = [];
    editor.state.doc.descendants((node, position) => {
      if (node.type.name !== 'heading') return;

      const level = node.attrs.level;
      if (level !== 1 && level !== 2 && level !== 3) return;

      const text = node.textContent.trim();
      if (text) {
        nextHeadings.push({ position, level, text });
      }
    });
    setHeadings(nextHeadings);
  }, [editor]);

  useEffect(() => {
    updateHeadings();
    if (!editor) return;

    const handleTransaction = ({ transaction }: { transaction: { docChanged: boolean } }) => {
      if (transaction.docChanged) updateHeadings();
    };
    editor.on('transaction', handleTransaction);
    return () => {
      editor.off('transaction', handleTransaction);
    };
  }, [editor, updateHeadings]);

  useEffect(() => {
    if (openPopover === null) return;

    const handlePointerDown = (event: PointerEvent) => {
      const container = openPopover === 'tools' ? toolsRef.current : contentsRef.current;
      if (event.target instanceof Node && container && !container.contains(event.target)) {
        setOpenPopover(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenPopover(null);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openPopover]);

  useEffect(() => {
    if (isVisible || openPopover === null) return;
    const timeout = window.setTimeout(() => setOpenPopover(null), 300);
    return () => window.clearTimeout(timeout);
  }, [isVisible, openPopover]);

  const handleToolsClick = () => {
    if (!isPro) {
      setOpenPopover(null);
      onOpenProModal();
      return;
    }
    setOpenPopover((current) => (current === 'tools' ? null : 'tools'));
  };

  const handleProofreadingClick = () => {
    if (!isPro) {
      setOpenPopover(null);
      onOpenProModal();
      return;
    }
    onToggleProofreading();
  };

  const handleLicenseClick = () => {
    setOpenPopover(null);
    onOpenProModal();
  };

  const handleHeadingClick = (heading: HeadingEntry) => {
    if (!editor) return;

    editor.commands.setTextSelection(heading.position + 1);
    editor.view.dom.focus({ preventScroll: true });
    const element = editor.view.nodeDOM(heading.position);
    if (element instanceof HTMLElement) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setOpenPopover(null);
  };

  return (
    <aside
      className={`fixed right-0 top-0 h-full w-64 px-6 pt-6 flex flex-col transition-all duration-300 ${
        isVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className="absolute top-6 right-6 flex flex-col items-end gap-1">
        <div ref={toolsRef} className="relative">
          <button
            type="button"
            onClick={handleToolsClick}
            aria-expanded={isPro && openPopover === 'tools'}
            aria-controls="pro-tools-panel"
            className={`${buttonBase} ${buttonText}`}
          >
            Инструменты Pro
          </button>
          {isPro && openPopover === 'tools' && (
            <div id="pro-tools-panel" className={panelClass} aria-label="Инструменты Pro">
              <span className={sectionLabel}>Шрифт</span>
              <div className="mt-1 flex flex-col">
                {FONT_OPTIONS.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={fontFamily === value}
                    onClick={() => onFontFamilyChange(value)}
                    className={`${buttonBase} ${
                      fontFamily === value
                        ? `${buttonText} border-b-2 border-slate-500 pb-1`
                        : buttonText
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <span className={`${sectionLabel} mt-3 block`}>Выравнивание</span>
              <div className="mt-1 flex flex-col">
                {ALIGN_OPTIONS.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onTextAlign(value)}
                    className={`${buttonBase} ${buttonText}`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <span className={`${sectionLabel} mt-3 block`}>Звук</span>
              <button
                type="button"
                onClick={onSoundToggle}
                aria-pressed={isSoundEnabled}
                className={`${buttonBase} ${
                  isSoundEnabled
                    ? `${buttonText} border-b-2 border-slate-500 pb-1`
                    : buttonText
                }`}
              >
                Машинка: {isSoundEnabled ? 'Вкл' : 'Выкл'}
              </button>

              <span className={`${sectionLabel} mt-3 block`}>Типограф</span>
              <button
                type="button"
                onClick={onTypograf}
                className={`${buttonBase} ${buttonText}`}
              >
                Типографировать текст
              </button>
              {typografStatus === 'ready' && (
                <span className="px-2 pt-1 text-[10px] font-serif opacity-60">Готово</span>
              )}

              <span className={`${sectionLabel} mt-3 block`}>Редактура</span>
              <button
                type="button"
                onClick={handleProofreadingClick}
                aria-pressed={proofreadingEnabled}
                className={`${buttonBase} ${
                  proofreadingEnabled
                    ? `${buttonText} border-b-2 border-slate-500 pb-1`
                    : buttonText
                }`}
              >
                Редактура и повторы: {proofreadingEnabled ? 'Вкл' : 'Выкл'}
              </button>

              <button
                type="button"
                onClick={handleLicenseClick}
                className={`${buttonBase} mt-3 border-t pt-2 ${buttonText}`}
              >
                Статус лицензии Pro
              </button>
            </div>
          )}
        </div>

        <div ref={contentsRef} className="relative">
          <button
            type="button"
            onClick={() => {
              if (openPopover === 'contents') {
                setOpenPopover(null);
              } else {
                updateHeadings();
                setOpenPopover('contents');
              }
            }}
            aria-expanded={openPopover === 'contents'}
            aria-controls="book-contents-panel"
            className={`${buttonBase} ${buttonText}`}
          >
            Содержание
          </button>
          {openPopover === 'contents' && (
            <div
              id="book-contents-panel"
              className={panelClass}
              aria-label="Содержание книги"
            >
              {headings.length === 0 ? (
                <p className="px-2 py-1 text-xs font-serif leading-relaxed opacity-60">
                  Выделите текст и сделайте его заголовком, чтобы здесь появилось содержание
                </p>
              ) : (
                <nav aria-label="Содержание книги" className="flex flex-col">
                  {headings.map((heading, index) => (
                    <button
                      key={`${heading.position}-${index}`}
                      type="button"
                      onClick={() => handleHeadingClick(heading)}
                      title={heading.text}
                      className={`${buttonBase} ${buttonText} truncate ${
                        heading.level === 2
                          ? 'ml-3'
                          : heading.level === 3
                            ? 'ml-6 text-xs'
                            : ''
                      }`}
                    >
                      {heading.text}
                    </button>
                  ))}
                </nav>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
