import { nameKey } from './normalise.ts';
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

/**
 * Labels for single results, by company number. Old names always get one, because the name
 * on the card is not the name that was searched. "Current name" is added only when the same
 * name is also another result's old name, so the two can be told apart.
 */
export function cardLabels(results: SearchResult[]): Map<string, string> {
  const byOldName = results.filter(({ kind }) => kind.startsWith('oldName'));
  const oldNames = new Set(byOldName.map(({ company }) => nameKey(company.oldName!)));

  const labels = new Map<string, string>();
  for (const { company } of results) {
    if (oldNames.has(nameKey(company.name))) labels.set(company.number, 'Current name');
  }
  for (const { company } of byOldName) labels.set(company.number, `Old name: ${company.oldName}`);
  return labels;
}
