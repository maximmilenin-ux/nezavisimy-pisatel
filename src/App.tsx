import React, { useCallback, useMemo, useEffect, useRef, useState } from 'react';
import type { Editor as TiptapEditor } from '@tiptap/react';
import { Theme, THEMES, ParagraphSpacing } from '@/types';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useFocusMode } from '@/hooks/useFocusMode';
import { usePro } from '@/hooks/usePro';
import { LeftPanel } from '@/components/LeftPanel';
import { Editor } from '@/components/Editor';
import { WordCount } from '@/components/WordCount';
import { MenuTrigger } from '@/components/MenuTrigger';
import { ProModal } from '@/components/ProModal';
import { RightPanel } from '@/components/RightPanel';
import { LandingPage } from '@/components/LandingPage';
import { typewriterSound } from '@/utils/typewriterSound';
import { russianTypograf } from '@/utils/russianTypograf';
import { IS_ELECTRON_RUNTIME } from '@/utils/constants';

export function App() {
  const [page, setPage] = useState<'landing' | 'editor'>(() =>
    IS_ELECTRON_RUNTIME || window.location.hash === '#editor' ? 'editor' : 'landing',
  );
  const { state, save } = useLocalStorage();
  const {
    isFocusMode,
    isTyping,
    startTyping,
  } = useFocusMode({
    delay: 1500,
  });

  const { content, theme, paragraphSpacing, focusMode, typewriterMode } = state;
  const editorRef = useRef<any>(null);
  const [editorInstance, setEditorInstance] = useState<TiptapEditor | null>(null);
  const { isPro, activate: activatePro, reset: resetPro } = usePro();
  const [proModalOpen, setProModalOpen] = useState(false);

  const openEditor = useCallback(() => {
    if (!IS_ELECTRON_RUNTIME && window.location.hash !== '#editor') {
      window.location.hash = 'editor';
    }
    setPage('editor');
  }, []);

  const openLanding = useCallback(() => {
    if (IS_ELECTRON_RUNTIME) return;
    if (window.location.hash) {
      window.history.pushState(null, '', `${window.location.pathname}${window.location.search}`);
    }
    setProModalOpen(false);
    setPage('landing');
  }, []);

  const openLicense = useCallback(() => {
    openEditor();
    setProModalOpen(true);
  }, [openEditor]);

  useEffect(() => {
    const syncPageWithLocation = () => {
      setPage(
        IS_ELECTRON_RUNTIME || window.location.hash === '#editor' ? 'editor' : 'landing',
      );
    };
    window.addEventListener('hashchange', syncPageWithLocation);
    window.addEventListener('popstate', syncPageWithLocation);
    return () => {
      window.removeEventListener('hashchange', syncPageWithLocation);
      window.removeEventListener('popstate', syncPageWithLocation);
    };
  }, []);

  useEffect(() => {
    if (page === 'editor') {
      editorInstance?.commands.focus();
    }
  }, [page, editorInstance]);

  const [fontFamily, setFontFamily] = useState<'serif' | 'sans' | 'mono' | null>(() => {
    try {
      const stored = localStorage.getItem('nezavisimy-pisatel-font');
      return stored === 'serif' || stored === 'sans' || stored === 'mono' ? stored : null;
    } catch {
      return null;
    }
  });

  const [isSoundEnabled, setIsSoundEnabled] = useState(() => typewriterSound.isEnabled());
  const [typografTrigger, setTypografTrigger] = useState(0);
  const [typografStatus, setTypografStatus] = useState<null | 'ready'>(null);

  useEffect(() => {
    try {
      if (fontFamily) {
        localStorage.setItem('nezavisimy-pisatel-font', fontFamily);
      } else {
        localStorage.removeItem('nezavisimy-pisatel-font');
      }
    } catch {}
  }, [fontFamily]);

  const handleSoundToggle = useCallback(() => {
    const next = !isSoundEnabled;
    setIsSoundEnabled(next);
    typewriterSound.setEnabled(next);
  }, [isSoundEnabled]);

  // Если в localStorage лежит JSON-строка TipTap, парсим её в объект,
  // иначе TipTap отобразит сырой текст JSON вместо отформатированного редактора
  const editorContent = useMemo(() => {
    if (!content) return '';
    if (typeof content === 'string' && content.trim().startsWith('{')) {
      try {
        return JSON.parse(content);
      } catch {
        return content;
      }
    }
    return content;
  }, [content]);

  const [isMenuVisible, setMenuVisible] = useState(true);
  const [isLeftMenuOpen, setLeftMenuOpen] = useState(false);
  const menuTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearMenuTimer = useCallback(() => {
    if (menuTimerRef.current) {
      clearTimeout(menuTimerRef.current);
      menuTimerRef.current = null;
    }
  }, []);

  const scheduleHideMenu = useCallback(() => {
    clearMenuTimer();
    menuTimerRef.current = setTimeout(() => {
      setMenuVisible(false);
    }, 1500);
  }, [clearMenuTimer]);

  const handleMouseMove = useCallback(() => {
    setMenuVisible(true);
    clearMenuTimer();
    if (!isLeftMenuOpen) {
      scheduleHideMenu();
    }
  }, [isLeftMenuOpen, clearMenuTimer, scheduleHideMenu]);

  const handleScroll = useCallback(() => {
    setMenuVisible(false);
    setLeftMenuOpen(false);
    scheduleHideMenu();
  }, [scheduleHideMenu]);

  const closeLeftMenu = useCallback(() => {
    setLeftMenuOpen(false);
    if (!isTyping) scheduleHideMenu();
  }, [isTyping, scheduleHideMenu]);

  const toggleLeftMenu = useCallback(() => {
    clearMenuTimer();
    setMenuVisible(true);
    if (isLeftMenuOpen) {
      setLeftMenuOpen(false);
      if (!isTyping) scheduleHideMenu();
    } else {
      setLeftMenuOpen(true);
    }
  }, [clearMenuTimer, isLeftMenuOpen, isTyping, scheduleHideMenu]);

  const handleContentChange = useCallback(
    (newContent: string) => {
      save({
        content: newContent,
      });
      startTyping();
      setMenuVisible(false);
      setLeftMenuOpen(false);
    },
    [save, startTyping],
  );

  const handleStatsChange = useCallback(
    (stats: { words: number; chars: number; charsNoSpaces: number }) => {
      save({
        wordCount: stats.words,
        charCount: stats.chars,
        charCountNoSpaces: stats.charsNoSpaces,
      });
    },
    [save],
  );

  const handleThemeChange = useCallback((newTheme: Theme) => {
    save({ theme: newTheme });
  }, [save]);

  const handleParagraphSpacingChange = useCallback(
    (spacing: ParagraphSpacing) => {
      save({ paragraphSpacing: spacing });
    },
    [save],
  );

  const handleFocusModeChange = useCallback((newFocusMode: boolean) => {
    save({ focusMode: newFocusMode });
  }, [save]);

  const handleTypewriterModeChange = useCallback((newTypewriterMode: boolean) => {
    save({ typewriterMode: newTypewriterMode });
  }, [save]);

  const handleEditorReady = useCallback((editor: TiptapEditor | null) => {
    setEditorInstance(editor);
  }, []);

  const handleFontFamilyChange = useCallback((font: 'serif' | 'sans' | 'mono') => {
    setFontFamily(font);
  }, []);

  const handleTextAlign = useCallback(
    (align: 'left' | 'center' | 'right' | 'justify') => {
      const editor = editorRef.current;
      if (editor) {
        editor.chain().focus().setTextAlign(align).run();
      }
    },
    []
  );

  const handleTypograf = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return;

    const tr = editor.state.tr;
    const changes: Array<{
      from: number;
      to: number;
      text: string;
      marks: readonly any[];
    }> = [];

    editor.state.doc.descendants((node, pos) => {
      if (node.isText) {
        const originalText = node.text ?? '';
        const typographed = russianTypograf(originalText);
        if (typographed !== originalText) {
          changes.push({
            from: pos,
            to: pos + originalText.length,
            text: typographed,
            marks: node.marks as readonly any[],
          });
        }
      }
    });

    // Применяем с конца к началу, чтобы позиции не сдвигались
    for (let i = changes.length - 1; i >= 0; i--) {
      const {from, to, text, marks} = changes[i];
      tr.delete(from, to);
      tr.insertText(text, from);
      for (const mark of marks) {
        tr.addMark(from, from + text.length, mark);
      }
    }

    if (changes.length > 0) {
      editor.view.dispatch(tr);
      editor.commands.focus();
    }

    setTypografStatus('ready');
    setTimeout(() => setTypografStatus(null), 2000);
    setTypografTrigger((t) => t + 1);
  }, []);

  const themeColors = useMemo(() => THEMES[theme], [theme]);

  useEffect(() => {
    if (isTyping) {
      setMenuVisible(false);
      setLeftMenuOpen(false);
    }
  }, [isTyping]);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      clearMenuTimer();
    };
  }, [handleMouseMove, handleScroll, clearMenuTimer]);

  if (!IS_ELECTRON_RUNTIME && page === 'landing') {
    return <LandingPage onOpenEditor={openEditor} onOpenLicense={openLicense} />;
  }

  return (
    <div
      className="min-h-screen w-full transition-colors duration-300"
      style={{
        backgroundColor: themeColors.bg,
        color: themeColors.text,
      }}
      data-theme={theme}
    >
      <MenuTrigger
        onToggle={toggleLeftMenu}
        isVisible={isMenuVisible}
        isOpen={isLeftMenuOpen}
      />
      <LeftPanel
        theme={theme}
        onThemeChange={handleThemeChange}
        paragraphSpacing={paragraphSpacing}
        onParagraphSpacingChange={handleParagraphSpacingChange}
        focusMode={focusMode}
        onFocusModeChange={handleFocusModeChange}
        typewriterMode={typewriterMode}
        onTypewriterModeChange={handleTypewriterModeChange}
        isOpen={isLeftMenuOpen}
        onClose={closeLeftMenu}
        editorRef={editorRef}
        isPro={isPro}
        onOpenProModal={() => setProModalOpen(true)}
        onOpenHome={openLanding}
        fontFamily={fontFamily}
      />
      <RightPanel
        theme={theme}
        isPro={isPro}
        onOpenProModal={() => setProModalOpen(true)}
        isVisible={isMenuVisible}
        fontFamily={fontFamily}
        onFontFamilyChange={handleFontFamilyChange}
        onTextAlign={handleTextAlign}
        isSoundEnabled={isSoundEnabled}
        onSoundToggle={handleSoundToggle}
        onTypograf={handleTypograf}
        typografStatus={typografStatus}
        editor={editorInstance}
      />
      <Editor
        content={editorContent}
        onChange={handleContentChange}
        onStatsChange={handleStatsChange}
        theme={theme}
        paragraphSpacing={paragraphSpacing}
        focusMode={focusMode}
        typewriterMode={typewriterMode}
        editorRef={editorRef}
        onEditorReady={handleEditorReady}
        fontFamily={fontFamily}
        isSoundEnabled={isSoundEnabled}
      />
      <WordCount
        wordCount={state.wordCount}
        charCount={state.charCount}
        charCountNoSpaces={state.charCountNoSpaces}
        isVisible={isMenuVisible}
      />
      <ProModal
        isOpen={proModalOpen}
        onClose={() => setProModalOpen(false)}
        isPro={isPro}
        theme={theme}
        onActivate={activatePro}
        onReset={resetPro}
      />
    </div>
  );
}

export default App;