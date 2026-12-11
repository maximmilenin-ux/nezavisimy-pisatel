import React, { useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import type { Editor as TiptapEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Focus from '@tiptap/extension-focus';
import TextAlign from '@tiptap/extension-text-align';
import { Proofreading, proofreadingPluginKey } from '@/extensions/proofreading';
import { BubbleMenuEditor } from './BubbleMenu';
import { typewriterSound } from '@/utils/typewriterSound';
import { ParagraphSpacing } from '@/types';

interface EditorProps {
  content: string;
  onChange: (content: string) => void;
  onStatsChange: (stats: { words: number; chars: number; charsNoSpaces: number }) => void;
  theme: string;
  paragraphSpacing: ParagraphSpacing;
  focusMode: boolean;
  typewriterMode: boolean;
  editorRef: React.MutableRefObject<any> | null;
  onEditorReady: (editor: TiptapEditor | null) => void;
  fontFamily?: 'serif' | 'sans' | 'mono' | null;
  isSoundEnabled?: boolean;
  proofreadingEnabled: boolean;
  onProofreadingCountChange: (count: number) => void;
}

function isKeyboardEdit(inputType: string): boolean {
  if (inputType.startsWith('insert')) {
    return !['insertFromPaste', 'insertFromDrop', 'insertFromYank'].some((type) =>
      inputType.startsWith(type),
    );
  }
  return (
    inputType.startsWith('delete') &&
    !['deleteByCut', 'deleteByDrag'].some((type) => inputType.startsWith(type))
  );
}

export function Editor({ content, onChange, onStatsChange, theme, paragraphSpacing, focusMode, typewriterMode, editorRef: editorInstanceRef, onEditorReady, fontFamily, isSoundEnabled, proofreadingEnabled, onProofreadingCountChange }: EditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const typewriterModeRef = useRef(typewriterMode);
  const pendingKeyboardEditRef = useRef(false);
  const pendingEditTimerRef = useRef<number | null>(null);
  const scrollFrameRef = useRef<number | null>(null);

  const fontClass = fontFamily === 'serif' ? 'font-antique' : fontFamily === 'sans' ? 'font-sans' : fontFamily === 'mono' ? 'font-mono' : 'font-antique';

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Focus.configure({ className: 'has-focus', mode: 'shallowest' }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Proofreading,
    ],
    content,
    editorProps: {
      attributes: {
        class: 'prose-editor',
      },
    },
    onCreate: ({ editor }) => {
      if (editorInstanceRef) {
        editorInstanceRef.current = editor;
      }
      onEditorReady(editor);
      const text = editor.getText();
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      const chars = text.length;
      const charsNoSpaces = text.replace(/\s/g, '').length;
      onStatsChange({ words, chars, charsNoSpaces });
      onProofreadingCountChange(proofreadingPluginKey.getState(editor.state)?.repetitionCount ?? 0);
    },
    onUpdate: ({ editor }) => {
      const json = editor.getJSON();
      onChange(JSON.stringify(json));
      const plainText = editor.getText();
      const words = plainText.trim() ? plainText.trim().split(/\s+/).length : 0;
      const chars = plainText.length;
      const charsNoSpaces = plainText.replace(/\s/g, '').length;
      onStatsChange({ words, chars, charsNoSpaces });
      onProofreadingCountChange(proofreadingPluginKey.getState(editor.state)?.repetitionCount ?? 0);

      if (pendingKeyboardEditRef.current) {
        pendingKeyboardEditRef.current = false;
        if (pendingEditTimerRef.current !== null) {
          window.clearTimeout(pendingEditTimerRef.current);
          pendingEditTimerRef.current = null;
        }

        if (typewriterModeRef.current) {
          if (scrollFrameRef.current !== null) {
            window.cancelAnimationFrame(scrollFrameRef.current);
          }
          scrollFrameRef.current = window.requestAnimationFrame(() => {
            scrollFrameRef.current = null;
            if (!typewriterModeRef.current || !editor.isFocused || !editor.state.selection.empty) return;

            const { from } = editor.state.selection;
            const cursor = editor.view.coordsAtPos(from);
            const cursorCenter = (cursor.top + cursor.bottom) / 2;
            const offset = cursorCenter - window.innerHeight / 2;
            if (Math.abs(offset) > 1) {
              window.scrollBy({ top: offset, behavior: 'smooth' });
            }
          });
        }
      }
    },
    onDestroy: () => {
      if (editorInstanceRef?.current === editor) {
        editorInstanceRef.current = null;
        onEditorReady(null);
      }
    },
  });

  useEffect(() => {
    typewriterModeRef.current = typewriterMode;
  }, [typewriterMode]);

  useEffect(() => {
    if (!editor) return;
    const pluginState = proofreadingPluginKey.getState(editor.state);
    if (pluginState?.enabled !== proofreadingEnabled) {
      editor.view.dispatch(editor.state.tr.setMeta(proofreadingPluginKey, proofreadingEnabled));
    }
    onProofreadingCountChange(
      proofreadingEnabled ? proofreadingPluginKey.getState(editor.state)?.repetitionCount ?? 0 : 0,
    );
  }, [editor, proofreadingEnabled, onProofreadingCountChange]);

  useEffect(() => {
    if (!editor) return;

    const markKeyboardEdit = () => {
      pendingKeyboardEditRef.current = true;
      if (pendingEditTimerRef.current !== null) {
        window.clearTimeout(pendingEditTimerRef.current);
      }
      pendingEditTimerRef.current = window.setTimeout(() => {
        pendingKeyboardEditRef.current = false;
        pendingEditTimerRef.current = null;
      }, 500);
    };

    const handleBeforeInput = (event: InputEvent) => {
      if (event.isTrusted && isKeyboardEdit(event.inputType)) {
        markKeyboardEdit();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.isTrusted && ['Enter', 'Backspace', 'Delete'].includes(event.key)) {
        markKeyboardEdit();
      }
    };

    const cancelPendingScroll = () => {
      pendingKeyboardEditRef.current = false;
      if (pendingEditTimerRef.current !== null) {
        window.clearTimeout(pendingEditTimerRef.current);
        pendingEditTimerRef.current = null;
      }
      if (scrollFrameRef.current !== null) {
        window.cancelAnimationFrame(scrollFrameRef.current);
        scrollFrameRef.current = null;
      }
    };

    editor.view.dom.addEventListener('beforeinput', handleBeforeInput, true);
    editor.view.dom.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('wheel', cancelPendingScroll, { passive: true });
    window.addEventListener('pointerdown', cancelPendingScroll, true);
    window.addEventListener('touchstart', cancelPendingScroll, { passive: true });

    return () => {
      editor.view.dom.removeEventListener('beforeinput', handleBeforeInput, true);
      editor.view.dom.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('wheel', cancelPendingScroll);
      window.removeEventListener('pointerdown', cancelPendingScroll, true);
      window.removeEventListener('touchstart', cancelPendingScroll);
      cancelPendingScroll();
    };
  }, [editor]);

  // Звуки печатной машинки при нажатии клавиш
  useEffect(() => {
    if (isSoundEnabled) {
      typewriterSound.init();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isSoundEnabled || e.repeat) return;

      // Игнорируем служебные клавиши
      if (
        e.key === 'Shift' ||
        e.key === 'Control' ||
        e.key === 'Alt' ||
        e.key === 'Meta' ||
        e.key === 'CapsLock' ||
        e.key === 'Tab' ||
        e.key.startsWith('Arrow') ||
        e.key === 'Escape'
      ) {
        return;
      }

      if (e.key === ' ' || e.key === 'Backspace') {
        typewriterSound.playSpace();
      } else if (e.key === 'Enter') {
        typewriterSound.playEnter();
      } else {
        typewriterSound.playKey();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSoundEnabled]);

  return (
    <div
      ref={editorRef}
      className={`flex flex-col w-full pt-6 pl-64 pr-4 sm:px-6 lg:px-8 ${focusMode ? 'focus-mode' : ''} ${typewriterMode ? 'typewriter-mode' : ''} ${fontClass}`}
      data-theme={theme}
      data-paragraph-spacing={paragraphSpacing}
    >
      <div className="w-full max-w-[700px] relative mx-auto">
        <div className="prose-editor">
          {editor ? (
            <>
              <BubbleMenuEditor editor={editor} />
              <EditorContent editor={editor} className="editor-textarea" />
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}