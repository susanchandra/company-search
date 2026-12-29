import type { Company } from '../data/company.ts';
import { nameKey } from '../search/normalise.ts';
import type { SearchResult } from '../search/types.ts';

export type CompareField = 'state' | 'status' | 'date';

export type NameGroup = {
  key: string;
  /** The results with this name that the filters let through. */
  shown: SearchResult[];
  /** The details that differ between the companies shown. These are highlighted. */
  compare: CompareField[];
  /** Null when no other result has this name. */
  warning: string | null;
};

/**
 * Puts results with the same name together. `results` is every match and `visible` is what the
 * filters let through, so a filter cannot hide the fact that a name is shared.
 */
export function groupByName(results: SearchResult[], visible: SearchResult[]): NameGroup[] {
  const isVisible = new Set(visible);
  const groups = new Map<string, SearchResult[]>();
  for (const result of results) {
    const key = nameKey(result.company.name);
    groups.set(key, [...(groups.get(key) ?? []), result]);
  }

  return [...groups].flatMap(([key, all]) => {
    const shown = all.filter((result) => isVisible.has(result));
    if (shown.length === 0) return [];
    const companies = shown.map((result) => result.company);
    const compare = findDifferences(companies);
    const warning = all.length > 1 ? writeWarning(all.length, companies, compare) : null;
    return [{ key, shown, compare, warning }];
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

function writeWarning(total: number, shown: Company[], compare: CompareField[]): string {
  const hidden = total - shown.length;
  const hiddenText = hidden > 0 ? `, ${hidden} ${hidden === 1 ? 'is' : 'are'} hidden by your filters` : '';
  const warning = `${total} companies share this name${hiddenText}.`;
  if (compare.length === 0) return warning;

  // If two companies share a state and year, the year is not enough: point to the full date.
  const stateAndYear = shown.map((company) => company.state + company.incorporated.slice(0, 4));
  const date = countDistinct(stateAndYear) < shown.length ? 'full date' : 'date';
  const words = compare.map((field) => (field === 'date' ? date : field));
  const last = words.pop();
  return `${warning} Compare the ${words.length > 0 ? `${words.join(', ')} and ` : ''}${last}.`;
}
