import { STATES, type State } from '../data/company.ts';
import { toWords } from './normalise.ts';

/** Finds a state name among the typed words, and returns it with the words that are left. */
export function findState(typed: string[]): { state: State; rest: string[] } | null {
  for (const state of Object.values(STATES)) {
    const stateWords = toWords(state);
    const start = typed.findIndex((_, i) => stateWords.every((word, j) => typed[i + j] === word));
    if (start >= 0) return { state, rest: [...typed.slice(0, start), ...typed.slice(start + stateWords.length)] };
  }
  return null;
}
