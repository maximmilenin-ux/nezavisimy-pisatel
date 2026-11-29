import { useState, useEffect, useRef, useCallback } from 'react';

interface UseFocusModeOptions {
  onTypingStart?: () => void;
  onTypingStop?: () => void;
  delay?: number;
}

export function useFocusMode({
  onTypingStart,
  onTypingStop,
  delay = 1500,
}: UseFocusModeOptions = {}) {
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mouseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mouseActive, setMouseActive] = useState(true);

  const startTyping = useCallback(() => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    if (!isTyping) {
      setIsTyping(true);
      setIsFocusMode(true);
      onTypingStart?.();
    }
  }, [isTyping, onTypingStart]);

  const stopTyping = useCallback(() => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
    }
    typingTimerRef.current = setTimeout(() => {
      setIsTyping(false);
      typingTimerRef.current = null;
      onTypingStop?.();
    }, delay);
  }, [delay, onTypingStop]);

  const handleMouseMove = useCallback(() => {
    if (!mouseActive) {
      setMouseActive(true);
    }
    if (mouseTimerRef.current) {
      clearTimeout(mouseTimerRef.current);
    }
    mouseTimerRef.current = setTimeout(() => {
      setMouseActive(false);
    }, 1000);
  }, [mouseActive]);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (mouseTimerRef.current) clearTimeout(mouseTimerRef.current);
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    };
  }, [handleMouseMove]);

  return {
    isFocusMode,
    isTyping,
    mouseActive,
    startTyping,
    stopTyping,
  };
}