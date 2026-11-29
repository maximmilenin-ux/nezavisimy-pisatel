import React from 'react';
import { Theme } from '@/types';
import { ThemeToggle } from './ThemeToggle';
import { APP_TITLE } from '@/utils/constants';

interface ToolbarProps {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  isVisible: boolean;
}

export function Toolbar({ theme, onThemeChange, isVisible }: ToolbarProps) {
  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 px-6 py-4 transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className="max-w-[800px] mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-lg">
            НП
          </div>
          <span className="font-serif text-xl font-semibold text-slate-900 tracking-tight">
            {APP_TITLE}
          </span>
        </div>
        <ThemeToggle theme={theme} onThemeChange={onThemeChange} />
      </div>
    </nav>
  );
}