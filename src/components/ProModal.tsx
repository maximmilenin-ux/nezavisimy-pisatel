import React, { useEffect, useState } from 'react';
import { Theme } from '@/types';

interface ProModalProps {
  isOpen: boolean;
  onClose: () => void;
  isPro: boolean;
  theme: Theme;
  onActivate: (key: string) => boolean;
  onReset: () => void;
}

const PRO_BENEFITS = [
  'Выбор гарнитуры шрифта (Антиква, Гротеск, Моно)',
  'Настройка выравнивания текста',
  'Живые звуки печатной машинки',
  'Русский типограф',
  'Экспорт в Word (.docx) и PDF (.pdf) с сохранением шрифта',
];

export function ProModal({
  isOpen,
  onClose,
  isPro,
  theme,
  onActivate,
  onReset,
}: ProModalProps) {
  const [licenseKey, setLicenseKey] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const isDark = theme === 'dark';

  // Закрытие по клавише Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleActivate = () => {
    setError('');
    setSuccess(false);
    const trimmed = licenseKey.trim();
    if (onActivate(trimmed)) {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1200);
    } else {
      setError('Неверный лицензионный ключ');
    }
  };

  const handleReset = () => {
    onReset();
    setError('');
    setSuccess(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm"
        onClick={(e) => e.stopPropagation()}
      />
      <div
        className={`relative z-50 w-full max-w-md p-6 flex flex-col gap-4 transition-all duration-300 ${
          isDark
            ? 'bg-slate-900 border border-slate-700 text-slate-100'
            : 'bg-white border border-slate-200 text-slate-900'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          className={`text-lg font-serif font-bold mb-2 ${
            isDark ? 'text-slate-100' : 'text-slate-900'
          }`}
        >
          Независимый писатель Pro
        </h2>

        {isPro ? (
          <>
            <p className="text-xs font-serif opacity-70 leading-relaxed">
              Лицензия Pro активна.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className={`text-left px-2 py-1 text-xs font-serif transition-colors ${
                isDark ? 'text-slate-400 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Сбросить лицензию
            </button>
            <button
              type="button"
              onClick={onClose}
              className={`text-left px-2 py-1 text-xs font-serif transition-colors ${
                isDark ? 'text-slate-400 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Вернуться в обычную версию
            </button>
          </>
        ) : (
          <>
            <p className="text-xs font-serif opacity-70 leading-relaxed mb-2">
              Преимущества Pro-версии:
            </p>
            <ul className="list-disc pl-4 text-xs font-serif opacity-70 leading-relaxed mb-3">
              {PRO_BENEFITS.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <input
              type="text"
              placeholder="Лицензионный ключ"
              value={licenseKey}
              onChange={(e) => setLicenseKey(e.target.value)}
              className={`w-full px-2 py-1 text-xs font-serif border ${
                isDark
                  ? 'bg-slate-800 border-slate-600 text-slate-100 placeholder-slate-500 focus:border-slate-400 focus:outline-none'
                  : 'bg-white border-slate-300 text-slate-900 placeholder-slate-500 focus:border-slate-500 focus:outline-none'
              }`}
            />
            {error && (
              <p className="text-xs text-red-500 font-serif opacity-80">{error}</p>
            )}
            {success && (
              <p className="text-xs text-green-500 font-serif opacity-80">
                Версия Pro активирована
              </p>
            )}
            <button
              type="button"
              onClick={handleActivate}
              className={`text-left px-2 py-1 text-xs font-serif transition-colors ${
                isDark ? 'text-slate-400 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Активировать
            </button>
            <button
              type="button"
              onClick={onClose}
              className={`text-left px-2 py-1 text-xs font-serif transition-colors ${
                isDark ? 'text-slate-400 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Закрыть
            </button>
          </>
        )}
      </div>
    </div>
  );
}
