import { Extension } from '@tiptap/react';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import type { EditorState } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';

interface TextRange {
  from: number;
  to: number;
}

interface ProofreadingPluginState {
  enabled: boolean;
  decorations: DecorationSet;
  repetitionCount: number;
}

interface WordRange extends TextRange {
  word: string;
  normalized: string;
}

const STOP_WORDS = new Set([
  'в', 'во', 'на', 'из', 'за', 'к', 'по', 'о', 'об', 'от', 'до', 'у', 'без', 'для', 'при', 'через', 'над', 'под', 'перед', 'между',
  'и', 'или', 'но', 'да', 'однако', 'это', 'этот', 'эта', 'эти', 'тот', 'та', 'то', 'те', 'такой', 'такая', 'такое', 'такие',
  'я', 'ты', 'он', 'она', 'оно', 'мы', 'вы', 'они', 'мой', 'моя', 'моё', 'мои', 'твой', 'твоя', 'твоё', 'твои', 'свой', 'своя', 'своё', 'свои',
  'не', 'ни', 'ничто', 'никто', 'здесь', 'там', 'где', 'куда', 'откуда', 'когда', 'сколько', 'который', 'чей', 'что', 'так', 'как',
  'бы', 'же', 'ли',
]);

const PARASITES = new Set([
  'является', 'являются', 'являться',
  'данный', 'данная', 'данное', 'данные',
  'в общем', 'как бы', 'на самом деле', 'в связи с тем',
  'осуществлять', 'имеет место',
]);

const WORD_PATTERN = /[а-яёa-z0-9'-]+/gi;
const MAX_PARASITE_WORDS = 4;

function splitIntoWords(text: string): WordRange[] {
  const words: WordRange[] = [];
  WORD_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = WORD_PATTERN.exec(text)) !== null) {
    words.push({
      word: match[0],
      normalized: match[0].toLowerCase(),
      from: match.index,
      to: match.index + match[0].length,
    });
  }
  return words;
}

function isStopWord(word: string): boolean {
  return STOP_WORDS.has(word);
}

function findRepetitions(words: WordRange[]): TextRange[] {
  const lastSeen = new Map<string, number>();
  const repeated = new Uint8Array(words.length);
  for (let i = 0; i < words.length; i++) {
    const current = words[i];
    if (isStopWord(current.normalized)) continue;
    const wordStem = current.normalized.slice(0, 5);
    const previousIndex = lastSeen.get(wordStem);
    if (previousIndex !== undefined && i - previousIndex < 25) {
      repeated[previousIndex] = 1;
      repeated[i] = 1;
    }
    lastSeen.set(wordStem, i);
  }
  const repetitions: TextRange[] = [];
  for (let i = 0; i < words.length; i++) {
    if (repeated[i]) repetitions.push({ from: words[i].from, to: words[i].to });
  }
  return repetitions;
}

function mergeAdjacentRanges(text: string, ranges: TextRange[]): TextRange[] {
  const merged: TextRange[] = [];
  let current: TextRange | undefined;
  for (const range of ranges) {
    if (current && text.slice(current.to, range.from).trim() === '') {
      current = { from: current.from, to: range.to };
      merged[merged.length - 1] = current;
    } else {
      current = { from: range.from, to: range.to };
      merged.push(current);
    }
  }
  return merged;
}

function findParasites(text: string, words: WordRange[]): TextRange[] {
  const ranges: TextRange[] = [];
  for (let i = 0; i < words.length; i++) {
    let phrase = '';
    for (let length = 1; length <= MAX_PARASITE_WORDS && i + length <= words.length; length++) {
      const word = words[i + length - 1];
      if (length > 1) {
        const previous = words[i + length - 2];
        if (text.slice(previous.to, word.from).trim() !== '') break;
        phrase += ' ';
      }
      phrase += word.normalized;
      if (PARASITES.has(phrase)) {
        ranges.push({ from: words[i].from, to: word.to });
      }
    }
  }
  return ranges;
}

function analyzeText(text: string): { repetitions: TextRange[]; parasites: TextRange[] } {
  const words = splitIntoWords(text);
  return {
    repetitions: findRepetitions(words),
    parasites: findParasites(text, words),
  };
}

export const proofreadingPluginKey = new PluginKey<ProofreadingPluginState>('proofreading');

function buildPluginState(state: EditorState, enabled: boolean): ProofreadingPluginState {
  if (!enabled) {
    return { enabled: false, decorations: DecorationSet.empty, repetitionCount: 0 };
  }

  const decorations: Decoration[] = [];
  let repetitionCount = 0;
  state.doc.descendants((node, pos) => {
    if (!node.isTextblock) return;
    const text = node.textBetween(0, node.content.size, '\n', '\n');
    const analysis = analyzeText(text);
    repetitionCount += analysis.repetitions.length;
    for (const range of mergeAdjacentRanges(text, analysis.repetitions)) {
      decorations.push(Decoration.inline(pos + 1 + range.from, pos + 1 + range.to, { class: 'proofreading-repetition' }));
    }
    for (const range of mergeAdjacentRanges(text, analysis.parasites)) {
      decorations.push(Decoration.inline(pos + 1 + range.from, pos + 1 + range.to, { class: 'proofreading-parasite' }));
    }
  });

  return {
    enabled: true,
    decorations: DecorationSet.create(state.doc, decorations),
    repetitionCount,
  };
}

export const Proofreading = Extension.create({
  name: 'proofreading',

  addProseMirrorPlugins() {
    return [
      new Plugin<ProofreadingPluginState>({
        key: proofreadingPluginKey,
        state: {
          init: () => ({ enabled: false, decorations: DecorationSet.empty, repetitionCount: 0 }),
          apply(transaction, pluginState, _oldState, newState) {
            const enabled = transaction.getMeta(proofreadingPluginKey) ?? pluginState.enabled;
            if (enabled !== pluginState.enabled || (enabled && transaction.docChanged)) {
              return buildPluginState(newState, enabled);
            }
            return pluginState;
          },
        },
        props: {
          decorations(state) {
            return proofreadingPluginKey.getState(state)?.decorations ?? DecorationSet.empty;
          },
        },
      }),
    ];
  },
});
