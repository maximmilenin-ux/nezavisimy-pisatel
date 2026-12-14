import React, { useEffect } from 'react';
import { Theme } from '@/types';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: Theme;
}

const COMPARISON_ROWS = [
  { criterion: 'Интерфейс и фокус', word: 'Перегруженные панели и ленты инструментов', scrivener: 'Минимализм, но сложная настройка под себя', np: 'Чистый лист без иконок, режим печатной машинки' },
  { criterion: 'Инструменты для книг', word: 'Нет', scrivener: 'Таймеры и цели', np: 'Спринты (15/25/45 мин), подсчёт авторских листов, 15 версий' },
  { criterion: 'Русская типографика и редактура', word: 'Базовая проверка правописания', scrivener: 'Нет адаптации под русский язык', np: 'Встроенный «Русский типограф», подсветка повторов и канцеляризмов' },
  { criterion: 'Книжный экспорт', word: 'Только DOCX/PDF', scrivener: 'Сложная настройка форматов', np: 'Готовые EPUB, FB2, DOCX и PDF в один клик' },
  { criterion: 'Стоимость', word: 'Подписка', scrivener: 'От 3 000 ₽ или подписка в валюте', np: 'Бесплатно база, 390 ₽ навсегда за Pro' },
];

const GUIDE_SECTIONS = [
  { title: 'Погружение в текст без отвлечений', text: 'Три темы оформления — Светлая, Бумага и Тёмная. Режим фокуса убирает лишние элементы интерфейса, прокрутка печатной машинки держит строку в центре экрана. Для полного погружения — полноэкранный режим (F11).' },
  { title: 'Писательский ритм и статистика', text: 'Спринт-таймер на 15, 25 или 45 минут, цель на сессию и автоматический подсчёт авторских листов (1 а.л. = 40 000 знаков с пробелами).' },
  { title: 'Стилистическая вычитка и типографика', text: 'Режим редактуры подсвечивает лексические повторы и канцеляризмы. «Русский типограф» расставляет кавычки-ёлочки, длинные тире и неразрывные пробелы.' },
  { title: 'Безопасное хранение и публикация', text: 'Локальное автосохранение, история из 15 снимков, экспорт в EPUB, FB2, Word (.docx) и PDF.' },
];

const FAQ_ITEMS = [
  { q: 'Где хранятся мои черновики и рукописи?', a: 'Все тексты хранятся исключительно локально в памяти вашего браузера или на компьютере. Мы не отправляем рукописи на внешние серверы, а встроенная история хранит последние 15 версий документа.' },
  { q: 'Нужен ли интернет для работы редактора?', a: 'Приложение для Windows работает полностью автономно без сети. Веб-версия на сайте независимыйписатель.рф также работает офлайн после первой загрузки страницы.' },
  { q: 'Чем бесплатная версия отличается от Pro?', a: 'Бесплатная версия: редактор, все темы, режим фокуса, спринты, содержание, история версий, сохранение в .txt и .md. Pro за 390 ₽ навсегда добавляет книжные шрифты, звуки печатной машинки, «Русский типограф», поиск повторов и экспорт в EPUB, FB2, DOCX и PDF.' },
  { q: 'Подходят ли файлы EPUB и FB2 для ЛитРес и Ridero?', a: 'Да, экспорт формирует валидные файлы EPUB и FictionBook (.fb2) с корректной кодировкой кириллицы и структурой глав по заголовкам, готовые к загрузке на площадки самиздата.' },
  { q: 'Как получить и активировать лицензионный ключ?', a: 'После разовой оплаты 390 ₽ на Boosty напишите автору в личные сообщения — вы получите ключ формата NP-XXXX-XXXX-XXXX. Ключ бессрочный, работает в веб-версии и на Windows, при смене компьютера его можно деактивировать.' },
];

export function HelpModal({ isOpen, onClose, theme }: HelpModalProps) {
  const isDark = theme === 'dark';
  const panelBg = isDark ? 'bg-slate-900 border border-slate-700 text-slate-100' : 'bg-white border border-slate-200 text-slate-900';
  const muted = isDark ? 'text-slate-400' : 'text-slate-500';
  const strong = isDark ? 'text-slate-100' : 'text-slate-900';
  const itemText = isDark ? 'text-slate-300 hover:text-slate-100' : 'text-slate-700 hover:text-slate-900';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div
        className={`relative z-50 w-full max-w-4xl max-h-[85vh] flex flex-col rounded-xl shadow-xl overflow-hidden ${panelBg}`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className={`shrink-0 flex items-center justify-between px-6 py-4 border-b ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
          <h2 className={`text-lg font-serif font-bold ${strong}`}>Справка и частые вопросы</h2>
          <button
            type="button"
            onClick={onClose}
            className={`px-2 py-1 text-xs font-serif transition-colors ${itemText}`}
          >
            Закрыть
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <section>
            <h3 className={`font-serif font-semibold mb-2 ${strong}`}>Почему авторы выбирают «Независимый писатель»</h3>
            <div className="overflow-x-auto">
              <table className="table-fixed w-full border-collapse mb-4 text-sm font-serif">
                <thead>
                  <tr className={`border-b ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
                    <th className={`w-[22%] text-left px-3 py-2.5 align-top border-r ${muted}`}>Критерий</th>
                    <th className={`w-[24%] text-left px-3 py-2.5 align-top border-r ${muted}`}>Word / Google Документы</th>
                    <th className={`w-[26%] text-left px-3 py-2.5 align-top border-r ${muted}`}>Scrivener / iA Writer</th>
                    <th className={`w-[28%] text-left px-3 py-2.5 align-top ${strong}`}>Независимый писатель</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row, i) => (
                    <tr key={i} className={`border-b ${isDark ? 'border-slate-800/50' : 'border-slate-100/50'}`}>
                      <td className={`w-[22%] px-3 py-2.5 align-top text-left font-bold border-r ${strong}`}>{row.criterion}</td>
                      <td className={`w-[24%] px-3 py-2.5 align-top text-left border-r ${itemText}`}>{row.word}</td>
                      <td className={`w-[26%] px-3 py-2.5 align-top text-left border-r ${itemText}`}>{row.scrivener}</td>
                      <td className={`w-[28%] px-3 py-2.5 align-top text-left ${strong} bg-slate-50/10 dark:bg-slate-800/30`}>{row.np}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-6">
            <h3 className={`font-serif font-semibold mb-2 ${strong}`}>Руководство автора</h3>
            <div className="space-y-3">
              {GUIDE_SECTIONS.map((s, i) => (
                <div key={i} className={`border-b ${isDark ? 'border-slate-700/40' : 'border-slate-200/50'} pb-2 mb-3 last:border-0 last:mb-0`}>
                  <h4 className={`font-serif font-medium mb-1 ${strong}`}>{s.title}</h4>
                  <p className={`text-sm font-serif leading-relaxed ${strong}`}>{s.text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-6">
            <h3 className={`font-serif font-semibold mb-2 ${strong}`}>Частые вопросы</h3>
            <div className="space-y-2">
              {FAQ_ITEMS.map((item, i) => (
                <details key={i} className={`border-b ${isDark ? 'border-slate-700/40' : 'border-slate-200/50'} pb-2 mb-3 last:border-0 last:mb-0`}>
                  <summary className={`cursor-pointer list-none font-serif text-sm font-medium ${strong}`}>{item.q}</summary>
                  <p className={`text-sm font-serif leading-relaxed mt-1 ${strong}`}>{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}