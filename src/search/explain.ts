import type { SearchOutcome, SearchResult } from './types.ts';

/** One line above the results, for a reason that is the same for all of them. */
export function noteAbove(outcome: SearchOutcome, query: string): string | null {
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
