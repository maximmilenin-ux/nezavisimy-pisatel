import React from 'react';

interface WordCountProps {
  wordCount: number;
  charCount: number;
  charCountNoSpaces: number;
  isVisible: boolean;
}

export function WordCount({ wordCount, charCount, charCountNoSpaces, isVisible }: WordCountProps) {
  const formatNumber = (n: number) => n.toLocaleString('ru-RU');

  return (
    <div
      className={`fixed bottom-6 left-6 text-sm font-serif text-slate-400 transition-all duration-300 ${isVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
    >
      <div className="whitespace-nowrap">
        <span>Слов: <span className="font-bold">{formatNumber(wordCount)}</span></span>
        <span className="mx-1 opacity-60">·</span>
        <span>Символов: <span className="font-bold">{formatNumber(charCount)}</span></span>
      </div>
    </div>
  );
}