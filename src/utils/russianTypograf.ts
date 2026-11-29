const SHORT_WORDS = new Set([
  'в', 'к', 'с', 'у', 'о', 'и', 'а', 'но', 'не', 'ни', 'по', 'из', 'от', 'до',
  'за', 'на', 'со', 'ко', 'во', 'об',
]);

const SHORT_PAIRS = ['ли', 'бы', 'же'];

const ABBREV = ['т. д.', 'т. п.', 'г.'];

export function russianTypograf(text: string): string {
  let result = text;

  // 1. Три точки (...) -> многоточие (…)
  result = result.replace(/\.{3,}/g, '…');

  // 2. Прямые кавычки " -> « » (по парам)
  let inQuotes = false;
  let quoted = '';
  for (let i = 0; i < result.length; i++) {
    const ch = result[i];
    if (ch === '"') {
      quoted += inQuotes ? '»' : '«';
      inQuotes = !inQuotes;
    } else {
      quoted += ch;
    }
  }
  result = quoted;

  // 3. Длинное тире с пробелами: ( - ) и (--) -> ( — )
  result = result.replace(/ -- /g, ' — ');
  result = result.replace(/ - /g, ' — ');

  // 4. Тире прямой речи в начале строки/абзаца (- Текст -> — Текст)
  result = result.replace(/(^|\n)- /g, '$1— ');

  // 5. Неразрывный пробел после коротких предлогов/союзов
  const shortWordsList = Array.from(SHORT_WORDS).join('|');
  const shortPairsList = SHORT_PAIRS.join('|');
  const abbrevList = ABBREV.join('|').replace(/\./g, '\\.');
  const nbspPattern = new RegExp(
    `\\b(${shortWordsList}|${shortPairsList}|${abbrevList})\\s(?=\\S)`,
    'gi'
  );
  result = result.replace(nbspPattern, (match, word) => {
    return word + '\u00A0';
  });

  // 6. Множественные пробелы -> один
  result = result.replace(/[ \t]{2,}/g, ' ');

  return result;
}
