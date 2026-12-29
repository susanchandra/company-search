import { expect, test } from 'vitest';
import type { Filters } from '../src/filters/filters.ts';
import { applyFilters, NO_FILTERS } from '../src/filters/filters.ts';
import { groupByName } from '../src/lookalikes/lookalikes.ts';
import { companies, find } from './helpers.ts';

const groupsFor = (query: string, filters: Filters = NO_FILTERS) => {
  const results = find(query);
  return groupByName(results, applyFilters(results, filters).visible);
};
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
  const shared = groupByName(all, all).filter((group) => group.warning !== null);
  expect(shared.flatMap((group) => group.shown)).toHaveLength(321);
  expect(shared.every((group) => group.compare.length > 0)).toBe(true);
});
