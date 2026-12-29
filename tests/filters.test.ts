import { expect, test } from 'vitest';
import { applyFilters } from '../src/filters/filters.ts';
import { find } from './helpers.ts';

const results = () => find('Yashodeep Agro');

test('no filters: everything shows and nothing is hidden', () => {
  expect(applyFilters(results(), { states: [], statuses: [] })).toEqual({ visible: results(), hiddenCount: 0 });
});

test('"Yashodeep Agro" in Kerala: nothing shows, and it says 7 matches are hidden', () => {
  expect(applyFilters(results(), { states: ['Kerala'], statuses: [] })).toEqual({ visible: [], hiddenCount: 7 });
});

test('"Yashodeep Agro" in Delhi: 2 show, and it says 5 are hidden', () => {
  const { visible, hiddenCount } = applyFilters(results(), { states: ['Delhi'], statuses: [] });
  expect(visible.map((r) => r.company.state)).toEqual(['Delhi', 'Delhi']);
  expect(hiddenCount).toBe(5);
});

test('several states widen the list, and status narrows it', () => {
  const { visible } = applyFilters(results(), { states: ['West Bengal', 'Delhi'], statuses: ['Active'] });
  expect(visible.map((r) => r.company.state)).toEqual(['Delhi', 'Delhi']);
});
