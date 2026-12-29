import { expect, test } from 'vitest';
import type { Filters } from '../src/filters/filters.ts';
import { NO_FILTERS } from '../src/filters/filters.ts';
import { groupByName, indexByName } from '../src/lookalikes/lookalikes.ts';
import { nameKey } from '../src/search/normalise.ts';
import { companies, find } from './helpers.ts';

const sameNames = indexByName(companies);
const groupsFor = (query: string, filters: Filters = NO_FILTERS) => groupByName(find(query), filters, sameNames);
const sharedGroups = (query: string, filters?: Filters) =>
  groupsFor(query, filters).filter((group) => group.warning !== null);

test('"Yashodeep Agro": 4 share the name, and only state and date differ', () => {
  const [group, ...others] = sharedGroups('Yashodeep Agro');
  expect(group!.shown.map((r) => r.company.name)).toEqual(Array(4).fill('Yashodeep Agro Private Limited'));
  expect(group!.compare).toEqual(['state', 'date']);
  expect(group!.warning).toBe('4 companies share this name. Compare the state and date.');
  expect(others).toEqual([]);
});

test('the two Everline Agro companies: same state and year, so it points to status and full date', () => {
  const [group] = sharedGroups('Everline Agro Private Limited');
  expect(group!.shown.map((r) => r.company.number).sort()).toEqual([
    'U55060GJ1987PTC151649',
    'U97818GJ1987PTC174665',
  ]);
  expect(group!.compare).toEqual(['status', 'date']);
  expect(group!.warning).toBe('2 companies share this name. Compare the status and full date.');
});

test('"Bluepeak Trading": both in West Bengal, so it does not mention the state', () => {
  expect(sharedGroups('Bluepeak Trading')[0]!.warning).toBe(
    '2 companies share this name. Compare the status and date.',
  );
});

test('says how many are hidden by filters, and compares only the ones still showing', () => {
  const [delhi] = sharedGroups('Yashodeep Agro', { states: ['Delhi'], statuses: [] });
  expect(delhi!.compare).toEqual(['date']);
  expect(delhi!.warning).toBe(
    '4 companies share this name, 2 are hidden by your filters. Compare the date.',
  );
});

test('still warns when filters leave only one, or hide only one', () => {
  const [one] = sharedGroups('Everline Agro Private Limited', { states: [], statuses: ['Strike Off'] });
  expect(one!.shown).toHaveLength(1);
  expect(one!.compare).toEqual([]);
  expect(one!.warning).toBe('2 companies share this name, 1 is hidden by your filters.');
});

test('a group that is hidden completely is left out', () => {
  expect(groupsFor('Yashodeep Agro', { states: ['Kerala'], statuses: [] })).toEqual([]);
});

test('companies that share a name are always shown together, once, and none are lost', () => {
  for (const query of ['everline', 'quillon', 'agro', 'vasundhra', 'private limited steels']) {
    const groups = groupsFor(query);
    expect(new Set(groups.map((g) => g.key)).size, query).toBe(groups.length);
    expect(groups.flatMap((g) => g.shown).map((r) => r.company.number).sort(), query).toEqual(
      find(query).map((r) => r.company.number).sort(),
    );
  }
});

test('"(India)" and "India" count as the same name, and every shared name has something to compare', () => {
  const all = companies.map((company) => ({ company, kind: 'nameExact' as const }));
  const shared = groupByName(all, NO_FILTERS, sameNames).filter((group) => group.warning !== null);
  expect(shared.flatMap((group) => group.shown)).toHaveLength(321);
  expect(shared.every((group) => group.compare.length > 0)).toBe(true);
});

// "Everline Foods" and "100411" both find one Quillon Agro India Private Limited, in West Bengal and Active.
// The other company with that name does not match the search.
test.each(['Everline Foods', '100411', 'U91543WB1991PTC100411'])(
  '"%s": says that 1 other company has this name, and offers to show both',
  (query) => {
    const [group] = groupsFor(query);
    expect(group!.shown).toHaveLength(1);
    expect(group!.warning).toBe('1 other company has this name.');
    expect(group!.seeAll).toEqual({ name: 'Quillon Agro India Private Limited', total: 2, clearsFilters: false });
    expect(find(group!.seeAll!.name).slice(0, 2).map((r) => r.kind)).toEqual(['nameExact', 'nameExact']);
  },
);

test('says when the other company is hidden by filters, and that showing it clears them', () => {
  const other = sameNames.get('quillon agro india private limited')!.find((c) => !c.number.endsWith('100411'))!;
  expect(other.state).not.toBe('West Bengal');
  const [group] = groupsFor('Everline Foods', { states: ['West Bengal'], statuses: [] });
  expect(group!.warning).toBe('1 other company has this name, hidden by your filters.');
  expect(group!.seeAll!.clearsFilters).toBe(true);
});

test('for every company, a search by its number or old name accounts for everyone with its name', () => {
  for (const company of companies) {
    const total = sameNames.get(nameKey(company.name))!.length;
    for (const query of company.oldName ? [company.number, company.oldName] : [company.number]) {
      const group = groupsFor(query).find((g) => g.shown.some((r) => r.company === company))!;
      expect(group.warning === null, query).toBe(total === 1);
      expect(group.seeAll?.total ?? group.shown.length, query).toBe(total);
    }
  }
});

test('a name search already shows them all, so there is no button', () => {
  expect(groupsFor('Yashodeep Agro').every((group) => group.seeAll === null)).toBe(true);
});

test('some matching, some not: counts both', () => {
  const [a, b, c] = sameNames.get('yashodeep agro private limited')!;
  const results = [a!, b!].map((company) => ({ company, kind: 'numberPart' as const }));
  const [group] = groupByName(results, NO_FILTERS, sameNames);
  expect(group!.warning).toMatch(/^2 companies here share this name\. Compare the .+\. 2 other companies have this name\.$/);
  const [filtered] = groupByName(results, { states: [a!.state], statuses: [] }, sameNames);
  expect(filtered!.warning).toMatch(/ other companies have this name, \d (is|are) hidden by your filters\.$|, all hidden by your filters\.$/);
  expect(c).toBeDefined();
});
