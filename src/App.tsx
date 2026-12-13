import { useCallback, useMemo, useEffect, useRef, useState } from 'react';
import type { Editor as TiptapEditor } from '@tiptap/react';
import type { Node as ProseMirrorNode } from '@tiptap/pm/model';
import { Theme, THEMES, ParagraphSpacing } from '@/types';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useFocusMode } from '@/hooks/useFocusMode';
import { usePro } from '@/hooks/usePro';
import { LeftPanel } from '@/components/LeftPanel';
import { Editor } from '@/components/Editor';
import { QuietStats } from '@/components/QuietStats';
import { MenuTrigger } from '@/components/MenuTrigger';
import { ProModal } from '@/components/ProModal';
import { RightPanel } from '@/components/RightPanel';
import { VersionHistoryModal } from '@/components/VersionHistoryModal';
import { SessionGoalModal } from '@/components/SessionGoalModal';
import { SprintControlModal } from '@/components/SprintControlModal';
import { SprintResultModal } from '@/components/SprintResultModal';
import { HelpModal } from '@/components/HelpModal';
import { GoalProgressBar } from '@/components/GoalProgressBar';
import { GoalReachedNotification } from '@/components/GoalReachedNotification';
import { LandingPage } from '@/components/LandingPage';
import { useAutosave } from '@/hooks/useAutosave';
import { useSession } from '@/hooks/useSession';
import { typewriterSound } from '@/utils/typewriterSound';
import { russianTypograf } from '@/utils/russianTypograf';
import { IS_ELECTRON_RUNTIME } from '@/utils/constants';

export function App() {
  const [page, setPage] = useState<'landing' | 'editor'>(() =>
    IS_ELECTRON_RUNTIME || window.location.hash === '#editor' ? 'editor' : 'landing',
  );
  const { state, save } = useLocalStorage();
  const {
    isTyping,
    startTyping,
  } = useFocusMode({
    delay: 1500,
  });

  const { content, theme, paragraphSpacing, focusMode, typewriterMode } = state;
  const editorRef = useRef<any>(null);
  const [editorInstance, setEditorInstance] = useState<TiptapEditor | null>(null);
  const { isPro, activate: activatePro, reset: resetPro } = usePro();
  const [proofreadingEnabled, setProofreadingEnabled] = useState(false);
  const [proofreadingRepetitionCount, setProofreadingRepetitionCount] = useState(0);
  const [proModalOpen, setProModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [statsHovered, setStatsHovered] = useState(false);
  const [statsPaused, setStatsPaused] = useState(false);
  const statsPauseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasTypedRef = useRef(false);
  const [versionHistoryOpen, setVersionHistoryOpen] = useState(false);
  const [pendingDraft, setPendingDraft] = useState<{ content: string; title: string } | null>(null);
  const [sessionGoalOpen, setSessionGoalOpen] = useState(false);
  const [sprintOpen, setSprintOpen] = useState(false);
  const [sprintResultOpen, setSprintResultOpen] = useState(false);
  const [sprintFinished, setSprintFinished] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [goalReached, setGoalReached] = useState(false);
  const [goalReachedTarget, setGoalReachedTarget] = useState(0);
  const [lastSprintDurationMinutes, setLastSprintDurationMinutes] = useState(15);

  const { isSaved, forceSnapshot } = useAutosave({
    content,
    onContentRestore: (draftContent, draftTitle) => {
      setPendingDraft({ content: draftContent, title: draftTitle });
      save({ content: draftContent });
    },
  });

  const { goal, setSessionGoal, resetGoal, wordsWritten, goalProgress, sprint, startSprint, stopSprint, sprintRemainingSeconds, sprintWordsWritten } = useSession({
    currentWords: state.wordCount,
  });

  useEffect(() => {
    if (!isPro) setProofreadingEnabled(false);
  }, [isPro]);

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
  const [, setTypografTrigger] = useState(0);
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

  const handleMouseMove = useCallback((event: MouseEvent) => {
    setStatsHovered(event.clientY > window.innerHeight - 80);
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

  const clearStatsPauseTimer = useCallback(() => {
    if (statsPauseTimerRef.current) {
      clearTimeout(statsPauseTimerRef.current);
      statsPauseTimerRef.current = null;
    }
  }, []);

  const handleContentChange = useCallback(
    (newContent: string) => {
      hasTypedRef.current = true;
      save({
        content: newContent,
      });
      startTyping();
      clearStatsPauseTimer();
      setStatsPaused(false);
      setMenuVisible(false);
      setLeftMenuOpen(false);
    },
    [save, startTyping, clearStatsPauseTimer],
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
    if (pendingDraft && editor) {
      try {
        const parsed =
          pendingDraft.content.trim().startsWith('{')
            ? JSON.parse(pendingDraft.content)
            : pendingDraft.content;
        editor.commands.setContent(parsed);
      } catch {
        editor.commands.setContent(pendingDraft.content);
      }
      setPendingDraft(null);
    }
  }, [pendingDraft]);

  // Тихая панель статистики: показывается после паузы в наборе более 3 секунд
  // и прячется сразу же, как только пользователь возобновляет печать
  useEffect(() => {
    if (!isTyping && hasTypedRef.current) {
      statsPauseTimerRef.current = setTimeout(() => {
        statsPauseTimerRef.current = null;
        setStatsPaused(true);
      }, 3000);
    } else if (isTyping) {
      clearStatsPauseTimer();
      setStatsPaused(false);
    }
    return () => {
      if (statsPauseTimerRef.current) {
        clearTimeout(statsPauseTimerRef.current);
        statsPauseTimerRef.current = null;
      }
    };
  }, [isTyping, clearStatsPauseTimer]);

  const toggleFullscreen = useCallback(async () => {
    if (window.electronAPI?.toggleFullscreen) {
      const isFullscreen = await window.electronAPI.toggleFullscreen();
      setIsFullscreen(isFullscreen);
    } else if (document.fullscreenElement) {
      await document.exitFullscreen();
      setIsFullscreen(false);
    } else {
      try {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } catch (error) {
        console.warn('Unable to enter fullscreen:', error);
      }
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'F11' && !IS_ELECTRON_RUNTIME) {
        event.preventDefault();
        toggleFullscreen();
      }
    };
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [toggleFullscreen]);

  useEffect(() => {
    if (!IS_ELECTRON_RUNTIME || !window.electronAPI?.onFullscreenChange) return;
    const unsubscribe = window.electronAPI.onFullscreenChange((isFull) => {
      setIsFullscreen(isFull);
    });
    return () => unsubscribe();
  }, []);

  const toggleVersionHistory = useCallback(() => {
    setVersionHistoryOpen((prev) => !prev);
  }, []);

  const handleRestoreVersion = useCallback(
    (contentJson: string) => {
      forceSnapshot(); // перед откатом текущий текст сохраняется как новый снимок
      save({ content: contentJson });
      setPendingDraft(null);
      editorInstance?.commands.setContent(
        contentJson.trim().startsWith('{') ? JSON.parse(contentJson) : contentJson,
      );
    },
    [forceSnapshot, save, editorInstance],
  );

  const handleOpenSessionGoal = useCallback(() => {
    setSessionGoalOpen(true);
  }, []);

  const handleOpenSprint = useCallback(() => {
    setSprintOpen(true);
  }, []);

  const handleOpenHelp = useCallback(() => {
    setHelpModalOpen(true);
  }, []);

  const handleToggleProofreading = useCallback(() => {
    if (!isPro) {
      setProModalOpen(true);
      return;
    }
    setProofreadingEnabled((enabled) => !enabled);
  }, [isPro]);

  const handleProofreadingCountChange = useCallback((count: number) => {
    setProofreadingRepetitionCount(count);
  }, []);

  const handleSetSessionGoal = useCallback((targetWords: number) => {
    setSessionGoal(targetWords);
    setSessionGoalOpen(false);
  }, [setSessionGoal]);

  const handleResetSessionGoal = useCallback(() => {
    resetGoal();
    setSessionGoalOpen(false);
  }, [resetGoal]);

  const handleAnotherSprint = useCallback((minutes: number) => {
    setSprintFinished(false);
    setSprintResultOpen(false);
    startSprint(minutes);
  }, [startSprint]);

  useEffect(() => {
    // Уведомление о достижении цели показывается только для реально установленной цели (targetWords > 0)
    if (goal.reached && goal.targetWords !== null && goal.targetWords > 0) {
      setGoalReached(true);
      setGoalReachedTarget(goal.targetWords);
    }
  }, [goal.reached, goal.targetWords]);

  const handleCloseGoalReached = useCallback(() => {
    setGoalReached(false);
  }, []);

  const wasSprintActiveRef = useRef(sprint.active);

  useEffect(() => {
    // Событие завершения спринта возникает только когда спринт был реально активен (durationSeconds > 0)
    // и перешёл из активного состояния в неактивное.
    if (wasSprintActiveRef.current && !sprint.active && sprint.durationSeconds > 0) {
      setLastSprintDurationMinutes(Math.round(sprint.durationSeconds / 60));
      setSprintFinished(true);
      setSprintResultOpen(true);
    }
    wasSprintActiveRef.current = sprint.active;
  }, [sprint.active, sprint.durationSeconds]);

  const handleCloseSprintResult = useCallback(() => {
    setSprintResultOpen(false);
    setSprintFinished(false);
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

    editor.state.doc.descendants((node: ProseMirrorNode, pos: number) => {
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
      <GoalProgressBar progress={goalProgress} active={goal.active} theme={theme} />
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
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        onOpenVersionHistory={toggleVersionHistory}
        onForceSnapshot={forceSnapshot}
        onOpenSessionGoal={handleOpenSessionGoal}
        onOpenSprint={handleOpenSprint}
        onOpenHelp={handleOpenHelp}
        goalActive={goal.active}
        goalProgress={goalProgress}
        sprintActive={sprint.active}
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
        proofreadingEnabled={proofreadingEnabled}
        onToggleProofreading={handleToggleProofreading}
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
        proofreadingEnabled={proofreadingEnabled}
        onProofreadingCountChange={handleProofreadingCountChange}
      />
      <QuietStats
        wordCount={state.wordCount}
        charCount={state.charCount}
        charCountNoSpaces={state.charCountNoSpaces}
        theme={theme}
        isVisible={statsHovered || statsPaused}
        isSaved={isSaved}
        goalActive={goal.active}
        goalWritten={wordsWritten}
        goalTarget={goal.targetWords}
        sprintActive={sprint.active}
        sprintRemainingSeconds={sprintRemainingSeconds}
        proofreadingActive={proofreadingEnabled}
        proofreadingRepetitionCount={proofreadingRepetitionCount}
      />
      <ProModal
        isOpen={proModalOpen}
        onClose={() => setProModalOpen(false)}
        isPro={isPro}
        theme={theme}
        onActivate={activatePro}
        onReset={resetPro}
      />
      <VersionHistoryModal
        isOpen={versionHistoryOpen}
        onClose={() => setVersionHistoryOpen(false)}
        theme={theme}
        onRestore={handleRestoreVersion}
      />
      <SessionGoalModal
        isOpen={sessionGoalOpen}
        onClose={() => setSessionGoalOpen(false)}
        theme={theme}
        onSetGoal={handleSetSessionGoal}
        onReset={handleResetSessionGoal}
      />
      <SprintControlModal
        isOpen={sprintOpen}
        onClose={() => setSprintOpen(false)}
        theme={theme}
        isActive={sprint.active}
        remainingSeconds={sprintRemainingSeconds}
        onStart={startSprint}
        onStop={stopSprint}
      />
      <SprintResultModal
        isOpen={sprintResultOpen && sprintFinished}
        onClose={handleCloseSprintResult}
        theme={theme}
        wordsWritten={sprintWordsWritten}
        durationMinutes={lastSprintDurationMinutes}
        onAnotherSprint={handleAnotherSprint}
      />
      <GoalReachedNotification
        isOpen={goalReached}
        onClose={handleCloseGoalReached}
        theme={theme}
        targetWords={goalReachedTarget}
      />
      <HelpModal
        isOpen={helpModalOpen}
        onClose={() => setHelpModalOpen(false)}
        theme={theme}
      />
    </div>
  );
}

export default App;