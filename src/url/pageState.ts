import { STATES, STATUSES, type State, type Status } from '../data/company.ts';
import type { Filters } from '../filters/filters.ts';

/** Everything needed to show the same page again. It is kept in the link. */
export type PageState = { query: string; filters: Filters };

/** Reads "?q=yashodeep+agro&state=Delhi". Filters we do not know are ignored. */
export function readLink(link: string): PageState {
  const params = new URLSearchParams(link);
  const states = params.getAll('state');
  const statuses = params.getAll('status');
  return {
    query: params.get('q') ?? '',
    filters: {
      states: [...new Set(states)].filter((state) => Object.values(STATES).includes(state as State)) as State[],
      statuses: [...new Set(statuses)].filter((status) => STATUSES.includes(status as Status)) as Status[],
    },
  };
}

export function writeLink({ query, filters }: PageState): string {
  const params = new URLSearchParams();
  if (query.trim()) params.set('q', query);
  for (const state of filters.states) params.append('state', state);
  for (const status of filters.statuses) params.append('status', status);
  const text = params.toString();
  return text && `?${text}`;
}
