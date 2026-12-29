import { findUnusedWords } from './cleanQuery.ts';
import type { SearchOutcome, SearchResult } from './types.ts';

/** What to say above the answer about how the search was read. Null if there is nothing to explain. */
export function noteAbove(outcome: SearchOutcome, query: string): string | null {
  const notes = [howItMatched(outcome, query), whatWasNotUsed(outcome, query)];
  return notes.filter(Boolean).join(' ') || null;
}

function whatWasNotUsed(outcome: SearchOutcome, query: string): string | null {
  // The other messages already say what to type.
  if (!['results', 'noMatch', 'needMore'].includes(outcome.type)) return null;
  const unused = findUnusedWords(query);
  if (unused.length === 0) return null;
  const start = unused.length === 1 ? `“${unused[0]}” was not used.` : 'Some words were not used.';
  return `${start} Please type the whole name in English letters.`;
}

/** A reason that is the same for all the results. */
function howItMatched(outcome: SearchOutcome, query: string): string | null {
  if (outcome.type !== 'results') return null;
  if (outcome.corrected) return `Showing results for “${outcome.corrected}”. You typed “${query.trim()}”.`;
  // Number matches are never mixed with other kinds, so the first result speaks for all.
  switch (outcome.results[0]?.kind) {
    case 'numberClose': return 'No company has exactly this number. This one differs by one character.';
    case 'numberPart': return 'Matched by part of the company number.';
    default: return null;
  }
}

/** An old-name match gets a label, because the name on the card is not the name that was searched. */
export function oldNameLabel({ kind, company }: SearchResult): string | null {
  return kind.startsWith('oldName') ? `Old name: ${company.oldName}` : null;
}
