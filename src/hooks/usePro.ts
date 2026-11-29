import { useState, useCallback } from 'react';

const PRO_STORAGE_KEY = 'nezavisimy-pisatel-pro';

export function usePro() {
  const [isPro, setIsPro] = useState<boolean>(() => {
    try {
      return localStorage.getItem(PRO_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const activate = useCallback((key: string): boolean => {
    if (key.startsWith('NP-PRO-') && key.length >= 10) {
      setIsPro(true);
      try {
        localStorage.setItem(PRO_STORAGE_KEY, 'true');
      } catch {}
      return true;
    }
    return false;
  }, []);

  const reset = useCallback(() => {
    setIsPro(false);
    try {
      localStorage.removeItem(PRO_STORAGE_KEY);
    } catch {}
  }, []);

  return { isPro, activate, reset };
}
