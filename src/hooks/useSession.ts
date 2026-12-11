import { useCallback, useEffect, useRef, useState } from 'react';

export interface SessionGoalState {
  targetWords: number;
  startWords: number | null;
  active: boolean;
  reached: boolean;
}

export interface SprintState {
  durationSeconds: number;
  startTime: number | null;
  startWords: number | null;
  active: boolean;
}

interface UseSessionProps {
  currentWords: number;
}

export function useSession({ currentWords }: UseSessionProps) {
  const [goal, setGoal] = useState<SessionGoalState>({
    targetWords: 0,
    startWords: null,
    active: false,
    reached: false,
  });
  const [sprint, setSprint] = useState<SprintState>({
    durationSeconds: 0,
    startTime: null,
    startWords: null,
    active: false,
  });
  const sprintTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetGoal = useCallback(() => {
    setGoal({ targetWords: 0, startWords: null, active: false, reached: false });
  }, []);

  const setSessionGoal = useCallback((targetWords: number) => {
    setGoal({ targetWords, startWords: currentWords, active: targetWords !== null && targetWords > 0, reached: false });
  }, [currentWords]);

  // Проверка достижения цели при изменении количества слов.
  // Срабатывает только для реально активной цели (targetWords !== null && targetWords > 0)
  // и только после фактического изменения количества слов.
  useEffect(() => {
    const isActiveGoal = goal.active && goal.targetWords !== null && goal.targetWords > 0 && goal.startWords !== null;
    if (!isActiveGoal || goal.reached) return;
    const startWords = goal.startWords!;
    const wordsWritten = Math.max(0, currentWords - startWords);
    if (wordsWritten >= goal.targetWords) {
      setGoal((prev) => ({ ...prev, active: false, reached: true }));
    }
  }, [currentWords, goal]);

  const startSprint = useCallback((minutes: number) => {
    const durationSeconds = minutes * 60;
    setSprint({ durationSeconds, startTime: Date.now(), startWords: currentWords, active: true });
  }, [currentWords]);

  const stopSprint = useCallback(() => {
    if (sprintTimeoutRef.current) {
      clearTimeout(sprintTimeoutRef.current);
      sprintTimeoutRef.current = null;
    }
    setSprint({ durationSeconds: 0, startTime: null, startWords: null, active: false });
  }, []);

  useEffect(() => {
    if (!sprint.active || sprint.startTime === null) return;
    sprintTimeoutRef.current = setTimeout(() => {
      sprintTimeoutRef.current = null;
      setSprint((prev) => ({ ...prev, active: false }));
    }, sprint.durationSeconds * 1000);
    return () => {
      if (sprintTimeoutRef.current) {
        clearTimeout(sprintTimeoutRef.current);
        sprintTimeoutRef.current = null;
      }
    };
  }, [sprint.active, sprint.startTime, sprint.durationSeconds]);

  const wordsWritten = goal.active && goal.startWords !== null ? Math.max(0, currentWords - goal.startWords) : 0;
  const goalProgress = goal.active && goal.targetWords > 0 ? Math.min(100, (wordsWritten / goal.targetWords) * 100) : 0;

  const sprintRemainingSeconds = sprint.active && sprint.startTime !== null
    ? Math.max(0, Math.ceil((sprint.startTime + sprint.durationSeconds * 1000 - Date.now()) / 1000))
    : 0;

  const sprintWordsWritten = sprint.active && sprint.startWords !== null ? Math.max(0, currentWords - sprint.startWords) : 0;

  return {
    goal,
    setSessionGoal,
    resetGoal,
    wordsWritten,
    goalProgress,
    sprint,
    startSprint,
    stopSprint,
    sprintRemainingSeconds,
    sprintWordsWritten,
  };
}
