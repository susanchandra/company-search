import { toWords } from './normalise.ts';

/** People often add these to a company name. No name in the data has them as a word. */
const EXTRA_WORDS = new Set(['the', 'co']);

/** "M/s" means "Messrs". Only at the start, with or without quotes or a full stop. */
const MS_AT_START = /^[\s"'“‘(]*m\s*\/\s*s\b\.?/i;

/** The typed words, without extras such as "M/s". Used only on searches, never on company names. */
export function cleanQuery(query: string): string[] {
  const words = toWords(query.replace(MS_AT_START, ' '));
  const kept = words.filter((word) => !EXTRA_WORDS.has(word));
  // If only extra words were typed, search for them as they are.
  return kept.length > 0 ? kept : words;
}
