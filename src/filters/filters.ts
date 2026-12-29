import type { Company, State, Status } from '../data/company.ts';
import type { SearchResult } from '../search/types.ts';

/** An empty list means that filter is off. */
export type Filters = { states: State[]; statuses: Status[] };

export const NO_FILTERS: Filters = { states: [], statuses: [] };

export const countFilters = ({ states, statuses }: Filters): number => states.length + statuses.length;

export const toggleState = (filters: Filters, state: State): Filters => ({
  ...filters,
  states: toggle(filters.states, state),
});

export const toggleStatus = (filters: Filters, status: Status): Filters => ({
  ...filters,
  statuses: toggle(filters.statuses, status),
});

export const passesFilters = (company: Company, { states, statuses }: Filters): boolean =>
  (states.length === 0 || states.includes(company.state)) &&
  (statuses.length === 0 || statuses.includes(company.status));

/** Also counts what the filters hide, so the page can always say so (spec decision 5). */
export function applyFilters(results: SearchResult[], filters: Filters) {
  const visible = results.filter(({ company }) => passesFilters(company, filters));
  return { visible, hiddenCount: results.length - visible.length };
}

const toggle = <T>(list: T[], item: T): T[] =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item];
