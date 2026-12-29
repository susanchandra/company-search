/**
 * How many one-letter mistakes separate two words. A mistake is a missing letter,
 * an extra letter, a wrong letter, or two neighbouring letters swapped.
 */
export function countMistakes(a: string, b: string): number {
  // table[i][j] = mistakes between the first i letters of a and the first j letters of b.
  const table = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) table[0]![j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const wrongLetter = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(
        table[i - 1]![j]! + 1,
        table[i]![j - 1]! + 1,
        table[i - 1]![j - 1]! + wrongLetter,
      );
      const swapped = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1];
      if (swapped) best = Math.min(best, table[i - 2]![j - 2]! + 1);
      table[i]![j] = best;
    }
  }
  return table[a.length]![b.length]!;
}

/** Spec decision 4: 2 mistakes for words of 7 letters or more, 1 for 4 to 6 letters, else none. */
const mistakesAllowed = (correctWord: string) =>
  correctWord.length >= 7 ? 2 : correctWord.length >= 4 ? 1 : 0;

/** Finds the word the user meant, or null if nothing is close or the answer is not clear. */
export function closestWord(typed: string, words: string[]): { word: string; mistakes: number } | null {
  if (typed.length < 3) return null;
  const [best, next] = words
    // A difference in length is already that many mistakes, so skip words that cannot be close.
    // 4 is the furthest that matters: 2 mistakes for the best, and 2 more for a clear gap.
    .filter((word) => Math.abs(word.length - typed.length) < 4)
    .map((word) => ({ word, mistakes: countMistakes(typed, word) }))
    .sort((a, b) => a.mistakes - b.mistakes);

  if (!best || best.mistakes > mistakesAllowed(best.word)) return null;
  // With 1 mistake the next word must be further away; with 2 it must be at least 2 further.
  const clear = !next || next.mistakes - best.mistakes >= best.mistakes;
  return clear ? best : null;
}
