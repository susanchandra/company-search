/** Words found in so many names that they say little about which company is meant. */
const COMMON_WORDS = new Set(['private', 'limited', 'india']);

const SHORT_FORMS: Record<string, string> = { pvt: 'private', ltd: 'limited' };

/** "Yashodeep Agro (India) Pvt. Ltd." becomes ["yashodeep", "agro", "india", "private", "limited"]. */
export function toWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((word) => SHORT_FORMS[word] ?? word);
}

/** Two names with the same key count as the same name. */
export const nameKey = (name: string): string => toWords(name).join(' ');

/** ["yashodeep", "agro"] becomes "Yashodeep Agro". */
export const toTitle = (words: string[]): string =>
  words.map((word) => word[0]!.toUpperCase() + word.slice(1)).join(' ');

export const isCommon = (word: string): boolean => COMMON_WORDS.has(word);

export const mainWords = (words: string[]): string[] => words.filter((word) => !isCommon(word));
