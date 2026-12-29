import type { State, Status } from '../data/company.ts';
import type { SearchResult } from '../search/types.ts';

/** An empty list means that filter is off. */
export type Filters = { states: State[]; statuses: Status[] };

/** Also counts what the filters hide, so the page can always say so (spec decision 5). */
export function applyFilters(results: SearchResult[], { states, statuses }: Filters) {
  const visible = results.filter(
    ({ company }) =>
      (states.length === 0 || states.includes(company.state)) &&
      (statuses.length === 0 || statuses.includes(company.status)),
  );
  return { visible, hiddenCount: results.length - visible.length };
}
