import React, { useEffect, useState } from 'react';
import { Theme } from '@/types';
import { BUY_KEY_URL } from '@/utils/constants';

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
  'Экспорт в Word (.docx), PDF (.pdf), EPUB (.epub) и FB2 (.fb2)',
  'Режим редактуры: подсветка повторов и канцеляризмов',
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
  const purchaseButtonStyle = isDark
    ? 'bg-[#FAF9F6] text-[#18181B] hover:bg-white'
    : 'bg-[#18181B] text-[#FAF9F6] hover:bg-[#343438]';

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
    const trimmed = licenseKey.trim().toUpperCase();
    setLicenseKey(trimmed);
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

  const handleKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLicenseKey(e.target.value.toUpperCase().trim());
  };

  const handleReset = () => {
    onReset();
    setError('');
    setSuccess(false);
    onClose();
  };

  const handleBuyKey = () => {
    if (BUY_KEY_URL) {
      window.open(BUY_KEY_URL, '_blank', 'noopener,noreferrer');
    }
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
              Деактивировать ключ на этом устройстве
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

            <div className="mb-3">
              <p className="text-xs font-serif font-bold mb-1">
                Стоимость: <span className="text-lg">390 ₽</span>
              </p>
              <p className="text-[10px] font-serif opacity-60">
                Разовая оплата — доступ навсегда, без подписки.
              </p>
            </div>

            <button
              type="button"
              onClick={handleBuyKey}
              className={`w-full inline-flex min-h-10 items-center justify-center px-4 py-2 text-xs transition-colors ${purchaseButtonStyle}`}
            >
              Купить ключ за 390 ₽
            </button>

            <p className="text-[10px] font-serif opacity-60 leading-relaxed mb-3">
              Оплата картой РФ или через СБП на Boosty — лицензионный ключ
              отправляется в личные сообщения сразу после оплаты.
            </p>

            <p className="text-[10px] font-serif opacity-60 leading-relaxed mb-3">
              После оплаты вы сразу получите персональный ключ вида{' '}
              <span className="font-bold">NP-XXXX-XXXX-XXXX</span>. Введите его ниже для мгновенной активации.
            </p>

            <input
              type="text"
              placeholder="NP-XXXX-XXXX-XXXX"
              value={licenseKey}
              onChange={handleKeyChange}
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
