import { toTitle } from './normalise.ts';
import { countMistakes } from './spelling.ts';

/** 0 is the same word and 1 is nothing alike. Up to this counts as worth suggesting. */
const CLOSE_ENOUGH = 0.45;

/**
 * "Did you mean" names, closest first, at most 3.
 * `phrases` are the names and single words we may suggest, in lower case.
 */
export function suggest(typedWords: string[], phrases: string[]): string[] {
  // One or two stray letters are close to too many words to be a useful clue.
  const typed = typedWords.filter((word) => word.length >= 3);
  if (typed.length === 0) return [];
  return phrases
    // Never add words the user did not type: one typed word gets one-word suggestions.
    .filter((phrase) => phrase.split(' ').length <= typed.length)
    .map((phrase) => ({ phrase, difference: phraseDifference(typed, phrase.split(' ')) }))
    .filter(({ difference }) => difference <= CLOSE_ENOUGH)
    .sort(
      (a, b) =>
        a.difference - b.difference ||
        a.phrase.length - b.phrase.length ||
        a.phrase.localeCompare(b.phrase),
    )
    .slice(0, 3)
    .map(({ phrase }) => toTitle(phrase.split(' ')));
}

/** The average, over the typed words, of how far each one is from its closest word in the phrase. */
function phraseDifference(typed: string[], phrase: string[]): number {
  const differences = typed.map((word) => Math.min(...phrase.map((other) => wordDifference(word, other))));
  return differences.reduce((sum, difference) => sum + difference, 0) / typed.length;
}

function wordDifference(typed: string, word: string): number {
  // Also compare with the start of the word, because the user may still be typing it.
  const start = word.slice(0, typed.length);
  return Math.min(countMistakes(typed, word), countMistakes(typed, start)) / typed.length;
}
