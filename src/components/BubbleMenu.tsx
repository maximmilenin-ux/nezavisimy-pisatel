import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Editor } from '@tiptap/react';

interface BubbleMenuEditorProps {
  editor: Editor | null;
}

export function BubbleMenuEditor({ editor }: BubbleMenuEditorProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const editorRef = useRef<Editor | null>(editor);

  editorRef.current = editor;

  const handleSelection = useCallback(() => {
    const ed = editorRef.current;
    if (!ed) {
      setIsVisible(false);
      return;
    }

    // Если выделения нет — скрываем меню
    if (ed.state.selection.empty) {
      setIsVisible(false);
      return;
    }

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      setIsVisible(false);
      return;
    }

    const rect = selection.getRangeAt(0).getBoundingClientRect();

    // Показываем только если выделение имеет реальную ширину
    if (rect.width > 0) {
      setPosition({ x: rect.left + rect.width / 2, y: rect.top - 45 });
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, []);

  useEffect(() => {
    const ed = editorRef.current;
    if (!ed) return;

    ed.on('selectionUpdate', handleSelection);
    window.addEventListener('mouseup', handleSelection);

    return () => {
      ed.off('selectionUpdate', handleSelection);
      window.removeEventListener('mouseup', handleSelection);
    };
  }, [handleSelection]);

  const handleFormat = useCallback((format: (editor: Editor) => void) => {
    const ed = editorRef.current;
    if (!ed) return;
    format(ed);
  }, []);

  if (!isVisible || !editorRef.current) return null;

  return (
    <div
      className="fixed z-[9999] flex items-center gap-1 px-2 py-1 bg-white/95 backdrop-blur-sm rounded-md shadow-md border border-white/30"
      style={{
        left: position.x,
        top: position.y,
        transform: 'translateX(-50%)',
      }}
    >
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => handleFormat((ed) => { ed.chain().focus().toggleBold().run(); })}
        className="text-xs font-serif px-1.5 py-0.5 transition-colors text-slate-500 hover:text-slate-900"
        title="Жирный (Ctrl+B)"
      >
        Ж
      </button>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => handleFormat((ed) => { ed.chain().focus().toggleItalic().run(); })}
        className="text-xs font-serif italic px-1.5 py-0.5 transition-colors text-slate-500 hover:text-slate-900"
        title="Курсив (Ctrl+I)"
      >
        К
      </button>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => handleFormat((ed) => { ed.chain().focus().toggleHeading({ level: 1 }).run(); })}
        className="text-xs font-serif px-1.5 py-0.5 transition-colors text-slate-500 hover:text-slate-900"
        title="Заголовок H1"
      >
        Заголовок
      </button>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => handleFormat((ed) => { ed.chain().focus().toggleHeading({ level: 2 }).run(); })}
        className="text-xs font-serif px-1.5 py-0.5 transition-colors text-slate-500 hover:text-slate-900"
        title="Подзаголовок H2"
      >
        Подзаголовок
      </button>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => handleFormat((ed) => { ed.chain().focus().toggleBlockquote().run(); })}
        className="text-xs font-serif px-1.5 py-0.5 transition-colors text-slate-500 hover:text-slate-900"
        title="Цитата"
      >
        Цитата
      </button>
    </div>
  );
}