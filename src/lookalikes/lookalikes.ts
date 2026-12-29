import type { Company } from '../data/company.ts';
import { passesFilters, type Filters } from '../filters/filters.ts';
import { nameKey } from '../search/normalise.ts';
import type { SearchResult } from '../search/types.ts';

export type CompareField = 'state' | 'status' | 'date';

export type NameGroup = {
  key: string;
  /** The results with this name that the filters let through. */
  shown: SearchResult[];
  /** The details that differ between the companies shown. These are highlighted. */
  compare: CompareField[];
  /** Null when no other company has this name. */
  warning: string | null;
  /** There when some companies with this name did not match the search, as with an old name. */
  seeAll: { name: string; total: number; clearsFilters: boolean } | null;
};

/** All companies by name, so a result can be checked against companies the search did not find. */
export function indexByName(companies: Company[]): Map<string, Company[]> {
  const index = new Map<string, Company[]>();
  for (const company of companies) {
    const key = nameKey(company.name);
    index.set(key, [...(index.get(key) ?? []), company]);
  }
  return index;
}

/**
 * Puts results with the same name together. `results` is every match, before filters, so a
 * filter cannot hide the fact that a name is shared.
 */
export function groupByName(
  results: SearchResult[],
  filters: Filters,
  sameNames: Map<string, Company[]>,
): NameGroup[] {
  const groups = new Map<string, SearchResult[]>();
  for (const result of results) {
    const key = nameKey(result.company.name);
    groups.set(key, [...(groups.get(key) ?? []), result]);
  }

  return [...groups].flatMap<NameGroup>(([key, matches]) => {
    const shown = matches.filter(({ company }) => passesFilters(company, filters));
    if (shown.length === 0) return [];
    const companies = shown.map((result) => result.company);
    const compare = findDifferences(companies);

    const all = sameNames.get(key) ?? [];
    if (all.length === matches.length) {
      const warning = all.length > 1 ? writeWarning(all.length, companies, compare) : null;
      return [{ key, shown, compare, warning, seeAll: null }];
    }
    const others = all.filter((company) => !companies.includes(company));
    const hidden = others.filter((company) => !passesFilters(company, filters)).length;
    const seeAll = { name: companies[0]!.name, total: all.length, clearsFilters: hidden > 0 };
    return [{ key, shown, compare, warning: writeOthersWarning(others.length, hidden, companies, compare), seeAll }];
  });
}

const countDistinct = (values: string[]) => new Set(values).size;

function findDifferences(companies: Company[]): CompareField[] {
  const fields: [CompareField, string[]][] = [
    ['state', companies.map((company) => company.state)],
    ['status', companies.map((company) => company.status)],
    ['date', companies.map((company) => company.incorporated)],
  ];
  return fields.filter(([, values]) => countDistinct(values) > 1).map(([field]) => field);
}

const countHidden = (hidden: number) =>
  hidden > 0 ? `, ${hidden} ${hidden === 1 ? 'is' : 'are'} hidden by your filters` : '';

/** When every company with this name matched the search. */
function writeWarning(total: number, shown: Company[], compare: CompareField[]): string {
  return `${total} companies share this name${countHidden(total - shown.length)}.${writeCompare(shown, compare)}`;
}

/** When some companies with this name did not match the search. */
function writeOthersWarning(others: number, hidden: number, shown: Company[], compare: CompareField[]): string {
  const start = shown.length > 1 ? `${shown.length} companies here share this name.${writeCompare(shown, compare)} ` : '';
  const other = others === 1 ? '1 other company has this name' : `${others} other companies have this name`;
  const allHidden = others === 1 ? ', hidden by your filters' : ', all hidden by your filters';
  return `${start}${other}${hidden === others ? allHidden : countHidden(hidden)}.`;
}

function writeCompare(shown: Company[], compare: CompareField[]): string {
  if (compare.length === 0) return '';
  // If two companies share a state and year, the year is not enough: point to the full date.
  const stateAndYear = shown.map((company) => company.state + company.incorporated.slice(0, 4));
  const date = countDistinct(stateAndYear) < shown.length ? 'full date' : 'date';
  const words = compare.map((field) => (field === 'date' ? date : field));
  const last = words.pop();
  return ` Compare the ${words.length > 0 ? `${words.join(', ')} and ` : ''}${last}.`;
}
