import type { Company } from '../data/company.ts';
import { nameKey } from '../search/normalise.ts';

/** "date" is used in place of "year" when the state and year are not enough to tell companies apart. */
export type DifferingField = 'state' | 'year' | 'date' | 'status' | 'capital';

export type LookalikeGroup = {
  companies: Company[];
  /** The fields to highlight. */
  differs: DifferingField[];
  warning: string;
};

/**
 * Finds companies that share a name. Pass every match, before filters are applied,
 * so a filter cannot hide the fact that a name is shared.
 */
export function findLookalikes(companies: Company[]): LookalikeGroup[] {
  const groups = new Map<string, Company[]>();
  for (const company of companies) {
    const key = nameKey(company.name);
    groups.set(key, [...(groups.get(key) ?? []), company]);
  }
  return [...groups.values()]
    .filter((group) => group.length > 1)
    .map((group) => {
      const differs = findDifferences(group);
      return { companies: group, differs, warning: writeWarning(group.length, differs) };
    });
}

function findDifferences(group: Company[]): DifferingField[] {
  const distinct = (value: (company: Company) => string | number) => new Set(group.map(value)).size;
  const year = (company: Company) => company.incorporated.slice(0, 4);

  const differs: DifferingField[] = [];
  if (distinct((c) => c.state) > 1) differs.push('state');
  if (distinct((c) => c.state + year(c)) < group.length) differs.push('date');
  else if (distinct(year) > 1) differs.push('year');
  if (distinct((c) => c.status) > 1) differs.push('status');
  if (distinct((c) => c.capital) > 1) differs.push('capital');
  return differs;
}

function writeWarning(count: number, differs: DifferingField[]): string {
  const checks = differs
    .filter((field) => field !== 'capital')
    .map((field) => (field === 'date' ? 'full date' : field));
  return `${count} companies share this name. Check the ${checks.join(', ')} and company number before you choose.`;
}
