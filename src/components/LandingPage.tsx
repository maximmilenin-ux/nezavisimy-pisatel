import { useEffect, useState } from 'react';
import { BUY_KEY_URL, WINDOWS_DOWNLOAD_URL } from '@/utils/constants';

interface LandingPageProps {
  onOpenEditor: () => void;
  onOpenLicense: () => void;
}

const FEATURES = [
  {
    title: 'Тишина и\u00A0фокус',
    description:
      'Интерфейс растворяется, когда вы\u00A0начинаете печатать. Режим фокуса подсвечивает текущий абзац, а\u00A0печатная машинка держит строку в\u00A0центре экрана.',
  },
  {
    title: 'Создано для\u00A0книг и\u00A0лонгридов',
    description:
      'Живое содержание по\u00A0главам и\u00A0подзаголовкам, счётчик слов и\u00A0три спокойные темы: светлая, бумажная и\u00A0тёмная.',
  },
  {
    title: 'Полная приватность',
    description:
      'Редактор работает локально в\u00A0браузере и\u00A0на\u00A0компьютере. Ваши черновики не\u00A0уходят на\u00A0чужие серверы.',
  },
];

const FREE_FEATURES = [
  'Неограниченный ввод текста',
  'Три темы оформления',
  'Режим фокуса и\u00A0печатная машинка',
  'Содержание книги',
  'Открытие и\u00A0сохранение .txt и\u00A0.md',
  'Цель на сессию и\u00A0писательский спринт',
];

const PRO_FEATURES = [
  'Антиква, гротеск и\u00A0моноширинный шрифт',
  'Выравнивание текста',
  'Живые звуки печатной машинки',
  'Русский типограф',
  'Экспорт в Word (.docx), PDF, EPUB и FB2 с сохранением кириллических шрифтов',
  'Режим редактуры: подсветка повторов и канцеляризмов',
];

export function LandingPage({ onOpenEditor, onOpenLicense }: LandingPageProps) {
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);
  const [licenseDialogOpen, setLicenseDialogOpen] = useState(false);
  const [demoTheme, setDemoTheme] = useState<'light' | 'paper' | 'dark'>('paper');
  const [demoPro, setDemoPro] = useState(false);

  useEffect(() => {
    if (!purchaseDialogOpen && !licenseDialogOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPurchaseDialogOpen(false);
        setLicenseDialogOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [purchaseDialogOpen, licenseDialogOpen]);

  const openLicense = () => {
    setPurchaseDialogOpen(false);
    onOpenLicense();
  };

  const openLicenseDialog = () => {
    setLicenseDialogOpen(true);
  };

  return (
    <div className="landing-page min-h-screen bg-[#FAF9F6] font-serif text-[#18181B]">
      <header className="border-b border-[#e7e3da]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-4 px-6 py-6 lg:px-10">
          <a
            href="#home"
            className="text-base tracking-tight sm:text-lg"
            aria-label="Независимый писатель — на главную"
          >
            <span className="mr-2 text-xl">—</span>
            {' '}Независимый писатель
          </a>
          <nav aria-label="Основная навигация" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <a href="#editor" onClick={onOpenEditor} className="transition-opacity hover:opacity-60">
              Открыть редактор
            </a>
            <a
              href={WINDOWS_DOWNLOAD_URL}
              className="transition-opacity hover:opacity-60"
              target="_blank"
              rel="noreferrer"
            >
              Скачать для Windows
            </a>
            <a href="#pro" className="transition-opacity hover:opacity-60">
              Версия Pro
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section id="home" className="mx-auto grid min-h-[min(760px,85vh)] max-w-7xl items-center gap-16 px-6 py-20 lg:grid-cols-[1.15fr_0.85fr] lg:px-10 lg:py-28">
          <div className="max-w-3xl">
            <h1 className="max-w-3xl text-3xl md:text-4xl lg:text-5xl leading-tight tracking-tight">
              Минималистичный текстовый редактор для писателей и сценаристов
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#55524d] sm:text-xl sm:leading-9">
              Пространство для слова. Текст и ничего лишнего.
            </p>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#55524d] sm:text-xl sm:leading-9">
              Минималистичный редактор для писателей, сценаристов и тех, кто работает со словом. Без отвлекающих панелей, рекламы и обязательных облаков — ваши тексты принадлежат только вам.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href="#editor"
                onClick={onOpenEditor}
                className="inline-flex min-h-12 items-center justify-center bg-[#18181B] px-6 py-3 text-sm text-[#FAF9F6] transition-colors hover:bg-[#343438]"
              >
                Начать писать онлайн
              </a>
              <a
                href={WINDOWS_DOWNLOAD_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center justify-center border border-[#bdb9b0] px-6 py-3 text-sm transition-colors hover:border-[#18181B]"
              >
                Скачать для Windows (.exe)
              </a>
            </div>
            <p className="mt-3 text-xs tracking-wide text-[#77736c]">
              Windows 10 / 11 <span className="px-1">•</span> Бесплатная базовая версия
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:justify-self-end">
            <div className="absolute -left-5 -top-5 h-full w-full border border-[#ded9cf]" />
            <div className="relative">
              <p className="mb-3 text-[10px] uppercase tracking-[0.24em] text-[#77736c]">Фрагмент рукописи</p>
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {['light', 'paper', 'dark'].map((t) => (
                  <button key={t} type="button" onClick={() => setDemoTheme(t)}
                    className={`text-xs font-serif px-2 py-1 uppercase tracking-widest transition-colors border-b-1 border-transparent ${demoTheme === t ? 'border-b-[#18181B] pb-1 text-[#18181B]' : demoTheme === 'dark' ? 'text-slate-400 hover:text-[#18181B]' : 'text-slate-400 hover:text-[#18181B]'}`}
                  >{t === 'light' ? 'Светлая' : t === 'paper' ? 'Бумага' : 'Тёмная'}</button>
                ))}
                  <button type="button" onClick={() => setDemoPro((prev) => !prev)}
                    className={`ml-auto text-xs font-serif px-2 py-1 uppercase tracking-widest transition-colors border-b-1 border-transparent ${demoPro ? 'border-b-[#18181B] pb-1 text-[#18181B]' : demoTheme === 'dark' ? 'text-slate-400 hover:text-[#18181B]' : 'text-slate-400 hover:text-[#18181B]'}`}
                  >Режим редактуры и типограф</button>
              </div>
              <div className={`relative p-6 sm:p-8 ${demoTheme === 'light' ? 'bg-[#ffffff]' : demoTheme === 'paper' ? 'bg-[#f1eee7]' : 'bg-[#18181B]'} ${demoTheme === 'light' || demoTheme === 'paper' ? 'border border-[#ded9cf] text-[#18181B]' : 'border border-[#343438] text-[#FAF9F6]'}`}
              >
                <h2 className="text-3xl leading-tight mb-6">Глава первая</h2>
                <p className="mt-6 text-base leading-7" dangerouslySetInnerHTML={{ __html: demoPro
                  ? 'Утро начиналось с тишины &mdash; на чистом, <span class="proofreading-repetition">чистом</span> листе осталось место для первой строки. &laquo;Я напишу книгу&raquo;, &mdash; подумал автор.'
                  : 'Утро начиналось с тишины. На чистом листе осталось место для первой строки, и этого было достаточно.' }} />
                {demoPro && (
                  <p className="mt-4 text-[10px] uppercase tracking-[0.24em] text-[#77736c]">
                    Подсветка повторов и бюрократизмов в режиме редактуры
                  </p>
                )}
                <div className="mt-10 flex items-center justify-between border-t pt-4 text-xs">
                  <span>{demoTheme === 'dark' ? 'Тёмная тема' : demoTheme === 'paper' ? 'Бумажная тема' : 'Светлая тема'}</span>
                  <span>01</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-[#e7e3da] bg-[#f5f3ed]">
          <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
            <p className="text-xs uppercase tracking-[0.24em] text-[#77736c]">Для долгой работы</p>
            <h2 className="mt-5 max-w-2xl text-3xl leading-tight tracking-tight sm:text-4xl">
              Почему «Независимый писатель»
            </h2>
            <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
              {FEATURES.map((feature, index) => (
                <article key={feature.title} className="border-t border-[#cfcac0] pt-5">
                  <p className="text-xs tracking-widest text-[#88837a]">0{index + 1}</p>
                  <h3 className="mt-5 text-xl">{feature.title}</h3>
                  <p className="mt-4 text-sm leading-7 text-[#5d5a54]">{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Comparison block */}
        <section className="border-y border-[#e7e3da] bg-[#FAF9F6]">
          <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
            <p className="text-xs uppercase tracking-[0.24em] text-[#77736c]">Сравнение</p>
            <h2 className="mt-5 max-w-2xl text-3xl leading-tight tracking-tight sm:text-4xl">
              Почему авторы уходят из Word и Google Документов
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#5d5a54]">
              Обычные текстовые редакторы созданы для офисных документов. «Независимый писатель» — для книг и сценариев.
            </p>
            <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              <article className="border border-[#ded9cf] p-6 sm:p-8">
                <p className="mb-3 text-xs uppercase tracking-[0.24em] text-[#77736c]">01</p>
                <h3 className="mt-0 mb-4 text-xl leading-tight">Чистый лист без отвлечений</h3>
                <p className="text-sm leading-7 text-[#5d5a54]">
                  Режим фокуса подсвечивает текущий абзац, а прокрутка печатной машинки держит строку в центре экрана. Никаких панелей, лент инструментов и лишних иконок.
                </p>
              </article>
              <article className="border border-[#ded9cf] p-6 sm:p-8">
                <p className="mb-3 text-xs uppercase tracking-[0.24em] text-[#77736c]">02</p>
                <h3 className="mt-0 mb-4 text-xl leading-tight">Навигация по главам и авторские листы</h3>
                <p className="text-sm leading-7 text-[#5d5a54]">
                  Живое содержание по заголовкам и автоматический подсчёт авторских листов в реальном времени (1 а.л. = 40 000 знаков с пробелами).
                </p>
              </article>
              <article className="border border-[#ded9cf] p-6 sm:p-8">
                <p className="mb-3 text-xs uppercase tracking-[0.24em] text-[#77736c]">03</p>
                <h3 className="mt-0 mb-4 text-xl leading-tight">Встроенный «Русский типограф»</h3>
                <p className="text-sm leading-7 text-[#5d5a54]">
                  Автоматическая замена кавычек-лапок на «ёлочки», дефисов на длинные тире, неразрывные пробелы — без сторонних сервисов.
                </p>
              </article>
              <article className="border border-[#ded9cf] p-6 sm:p-8">
                <p className="mb-3 text-xs uppercase tracking-[0.24em] text-[#77736c]">04</p>
                <h3 className="mt-0 mb-4 text-xl leading-tight">Мгновенный экспорт книги</h3>
                <p className="text-sm leading-7 text-[#5d5a54]">
                  Готовая рукопись экспортируется в EPUB, FB2, Word (.docx) и PDF с сохранением кириллических шрифтов и структуры глав.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section id="pro" className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
          <div className="max-w-none">
            <p className="text-xs uppercase tracking-[0.24em] text-[#77736c]">Просто начать</p>
            <h2 className="mt-5 text-3xl leading-tight tracking-tight sm:text-4xl">Бесплатно и Pro</h2>
            <p className="mt-4 text-base leading-7 text-[#5d5a54]">
              Начните с базовой версии. Все основные инструменты для письма доступны без ограничений.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <article className="flex flex-col border border-[#ded9cf] bg-white/50 p-7 sm:p-9">
              <p className="text-xs uppercase tracking-[0.2em] text-[#77736c]">Для каждого автора</p>
              <h3 className="mt-5 text-2xl">Базовая версия</h3>
              <p className="mt-2 text-sm text-[#77736c]">Бесплатно навсегда</p>
              <ul className="mt-8 flex-1 space-y-3 text-sm leading-6 text-[#4f4c47]">
                {FREE_FEATURES.map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <span aria-hidden="true">—</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <a
                href="#editor"
                onClick={onOpenEditor}
                className="mt-9 inline-flex min-h-12 items-center justify-center border border-[#bdb9b0] px-5 py-3 text-sm transition-colors hover:border-[#18181B]"
              >
                Открыть редактор
              </a>
            </article>

            <article className="flex flex-col border border-[#18181B] bg-[#18181B] p-7 text-[#FAF9F6] sm:p-9">
              <p className="text-xs uppercase tracking-[0.2em] text-[#c2beb5]">Больше свободы</p>
              <h3 className="mt-5 text-2xl">Независимый писатель Pro</h3>
              <p className="mt-2 text-sm text-[#c2beb5]">390 ₽ — разовая покупка, навсегда, без подписки</p>
              <ul className="mt-8 flex-1 space-y-3 text-sm leading-6 text-[#e2dfd8]">
                {PRO_FEATURES.map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <span aria-hidden="true">—</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
                {BUY_KEY_URL ? (
                  <a
                    href={BUY_KEY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center bg-[#FAF9F6] px-5 py-3 text-sm text-[#18181B] transition-colors hover:bg-white"
                  >
                    Купить лицензионный ключ
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPurchaseDialogOpen(true)}
                    className="inline-flex min-h-12 items-center justify-center bg-[#FAF9F6] px-5 py-3 text-sm text-[#18181B] transition-colors hover:bg-white"
                  >
                    Купить лицензионный ключ
                  </button>
                )}
                <button
                  type="button"
                  onClick={openLicense}
                  className="text-sm text-[#c2beb5] underline decoration-[#77736c] underline-offset-4 transition-colors hover:text-white"
                >
                  У меня уже есть ключ
                </button>
              </div>
              <p className="mt-4 text-[10px] text-[#c2beb5] leading-relaxed">
                Оплата картой РФ или через СБП на Boosty — лицензионный ключ
                отправляется в личные сообщения сразу после оплаты.
              </p>
            </article>
          </div>
        </section>

        {/* FAQ block */}
        <section className="border-y border-[#e7e3da] bg-[#f5f3ed]">
          <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
            <p className="text-xs uppercase tracking-[0.24em] text-[#77736c]">Перед покупкой</p>
            <h2 className="mt-5 max-w-2xl text-3xl leading-tight tracking-tight sm:text-4xl">
              Частые вопросы
            </h2>
            <div className="mt-12 space-y-3">
              <details className="border border-[#ded9cf]">
                <summary className="cursor-pointer list-none py-4 text-sm font-medium text-[#18181B] hover:text-[#343438] transition-colors">
                  Где хранятся файлы в веб-версии и не пропадут ли они при очистке кэша браузера?
                </summary>
                <p className="pb-4 text-sm leading-7 text-[#5d5a54]">
                  Черновики и история из 15 снимков хранятся локально в браузере (IndexedDB / LocalStorage). При агрессивной очистке данных сайта они могут удалиться. Для надёжности рекомендуем периодически сохранять рукопись в .md или .txt на диск, либо использовать десктопную версию для Windows.
                </p>
              </details>
              <details className="border border-[#ded9cf]">
                <summary className="cursor-pointer list-none py-4 text-sm font-medium text-[#18181B] hover:text-[#343438] transition-colors">
                  На скольких устройствах можно активировать один ключ Pro?
                </summary>
                <p className="pb-4 text-sm leading-7 text-[#5d5a54]">
                  Лицензионный ключ формата NP-XXXX-XXXX-XXXX привязывается к вашим личным устройствам и работает и в браузере, и в приложении для Windows. При смене компьютера или переустановке системы ключ можно деактивировать в настройках и перенести.
                </p>
              </details>
              <details className="border border-[#ded9cf]">
                <summary className="cursor-pointer list-none py-4 text-sm font-medium text-[#18181B] hover:text-[#343438] transition-colors">
                  Будут ли бесплатными будущие обновления?
                </summary>
                <p className="pb-4 text-sm leading-7 text-[#5d5a54]">
                  Да. Лицензия за 390 ₽ покупается один раз и навсегда. Все будущие обновления и новые инструменты внутри редактора достаются вам бесплатно, без подписок и доплат.
                </p>
              </details>
              <details className="border border-[#ded9cf]">
                <summary className="cursor-pointer list-none py-4 text-sm font-medium text-[#18181B] hover:text-[#343438] transition-colors">
                  Как быстро приходит ключ после оплаты на Boosty?
                </summary>
                <p className="pb-4 text-sm leading-7 text-[#5d5a54]">
                  После разовой оплаты поста на Boosty напишите автору в личные сообщения на площадке — персональный ключ отправляется сразу в ответном сообщении.
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e7e3da]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-7 text-xs text-[#77736c] lg:px-10">
          <span>© 2026 Независимый писатель · независимыйписатель.рф</span>
          <span>v1.1.0</span>
          <button
            type="button"
            onClick={openLicenseDialog}
            className="text-[#18181B] underline decoration-[#77736c] underline-offset-2 hover:opacity-60"
          >
            Условия использования и лицензия
          </button>
          <a
            href="https://boosty.to/nezavisimypisatel"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#18181B] underline decoration-[#77736c] underline-offset-2 hover:opacity-60"
          >
            Поддержка и вопросы по ключам
          </a>
          <a href="#editor" onClick={onOpenEditor} className="text-[#18181B] hover:opacity-60">
            Открыть редактор
          </a>
        </div>
      </footer>

      {licenseDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/35 px-5 py-8"
          onClick={() => setLicenseDialogOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="license-dialog-title"
            className="w-full max-w-md border border-[#ded9cf] bg-[#FAF9F6] p-7 text-[#18181B] shadow-xl sm:p-9"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="text-xs uppercase tracking-[0.2em] text-[#77736c]">Лицензия и условия использования</p>
            <h2 id="license-dialog-title" className="mt-4 text-2xl">Условия использования и лицензия</h2>
            <div className="mt-6 space-y-4 text-sm leading-7 text-[#5d5a54]">
              <p><strong>Бессрочное личное использование.</strong> Лицензионный ключ предоставляет право на использование редактора «Независимый писатель» в Pro-режиме на ваших личных устройствах без ограничения по сроку.</p>
              <p><strong>Локальное хранение данных.</strong> Все ваши тексты хранятся исключительно на вашем устройстве. Редактор не отправляет рукописи на сторонние серверы.</p>
              <p><strong>Активация и деактивация ключа.</strong> Ключ формата NP-XXXX-XXXX-XXXX активируется в настройках редактора. При смене компьютера ключ можно деактивировать и перенести на новое устройство.</p>
              <p><strong>Возврат средств.</strong> В связи с цифровым характером товара (лицензионный ключ) возврат возможен только в случае технической невозможности активации ключа.</p>
            </div>
            <div className="mt-7 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => setLicenseDialogOpen(false)}
                className="bg-[#18181B] px-5 py-3 text-sm text-[#FAF9F6] transition-colors hover:bg-[#343438]"
              >
                Понятно
              </button>
            </div>
          </section>
        </div>
      )}

      {purchaseDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/35 px-5 py-8"
          onClick={() => setPurchaseDialogOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="purchase-dialog-title"
            className="w-full max-w-md border border-[#ded9cf] bg-[#FAF9F6] p-7 text-[#18181B] shadow-xl sm:p-9"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="text-xs uppercase tracking-[0.2em] text-[#77736c]">Независимый писатель Pro</p>
            <h2 id="purchase-dialog-title" className="mt-4 text-2xl">
              Покупка скоро появится
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#5d5a54]">
              Платёжная страница пока не подключена. Когда она будет готова, здесь появится безопасная
              ссылка на оплату. Если у вас уже есть лицензионный ключ, его можно активировать в редакторе.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={openLicense}
                className="bg-[#18181B] px-5 py-3 text-sm text-[#FAF9F6] transition-colors hover:bg-[#343438]"
              >
                У меня уже есть ключ
              </button>
              <button
                type="button"
                onClick={() => setPurchaseDialogOpen(false)}
                className="px-3 py-3 text-sm text-[#5d5a54] transition-colors hover:text-[#18181B]"
              >
                Закрыть
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

