import { useState, useCallback } from 'react';
import { clearLicense, validateProKey } from '@/utils/license';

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
    if (validateProKey(key)) {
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
    clearLicense();
  }, []);

  return { isPro, activate, reset };
}
