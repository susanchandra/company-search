import { closestWord } from './spelling.ts';

/** One word of the search, after fixing its spelling and spacing. */
export type ReadWord = {
  text: string;
  /** True if this is only the start of a word, as when the user is still typing. */
  unfinished: boolean;
  mistakes: number;
};

/**
 * Turns typed words into words that appear in company names: "blue peak" becomes "bluepeak",
 * "yashodeepagro" becomes "yashodeep agro", "zefyrus" becomes "zephyrus".
 * Returns null if any word cannot be understood.
 */
export function readQuery(typed: string[], knownWords: string[]): ReadWord[] | null {
  const known = new Set(knownWords);
  const read: ReadWord[] = [];

  for (let i = 0; i < typed.length; i++) {
    const word = typed[i]!;
    const next = typed[i + 1];

    if (next && !known.has(word) && !known.has(next)) {
      const joined = readWord(word + next, known);
      if (joined) {
        read.push(joined);
        i++;
        continue;
      }
    }

    const single = readWord(word, known);
    if (single?.mistakes === 0) {
      read.push(single);
      continue;
    }
    const parts = splitWord(word, known);
    if (parts && (!single || totalMistakes(parts) < single.mistakes)) read.push(...parts);
    else if (single) read.push(single);
    else return null;
  }
  return read;
}

export const totalMistakes = (words: ReadWord[]): number =>
  words.reduce((sum, word) => sum + word.mistakes, 0);

function readWord(typed: string, known: Set<string>): ReadWord | null {
  if (known.has(typed)) return { text: typed, unfinished: false, mistakes: 0 };
  const words = [...known];
  if (words.some((word) => word.startsWith(typed))) return { text: typed, unfinished: true, mistakes: 0 };
  const closest = closestWord(typed, words);
  return closest && { text: closest.word, unfinished: false, mistakes: closest.mistakes };
}

/** Splits words typed without spaces, choosing the split with the fewest mistakes. */
function splitWord(typed: string, known: Set<string>): ReadWord[] | null {
  const longest = Math.max(...[...known].map((word) => word.length)) + 2;
  // best[end] = the best way to read the first `end` letters.
  const best: (ReadWord[] | null)[] = [[]];

  for (let end = 1; end <= typed.length; end++) {
    best[end] = null;
    for (let start = Math.max(0, end - longest); start <= end - 2; start++) {
      const before = best[start];
      if (!before) continue;
      const word = readWord(typed.slice(start, end), known);
      if (!word) continue;
      // Only the last word can be unfinished, and only if the rest is spelt correctly.
      // Otherwise "pravatya" could be read as "private" plus the start of "yashodeep".
      if (word.unfinished && (end < typed.length || totalMistakes(before) > 0)) continue;
      const parts = [...before, word];
      const current = best[end];
      if (!current || totalMistakes(parts) < totalMistakes(current)) best[end] = parts;
    }
  }
  return best[typed.length] ?? null;
}
