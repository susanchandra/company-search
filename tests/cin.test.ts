import { expect, test } from 'vitest';
import { find, numbers, search } from './helpers.ts';

test.each([
  'CIN: U91543WB1991PTC100411',
  'cin U91543WB1991PTC100411',
  'CIN-U91543WB1991PTC100411',
  'CIN: U91543 WB 1991 PTC 100411',
  'CIN 100411',
])('"%s" finds the company', (query) => {
  expect(numbers(find(query))).toEqual(['U91543WB1991PTC100411']);
});

test('one wrong character after "CIN" is still a close match', () => {
  expect(find('CIN: U91543WB1991PTC100412').map((r) => r.kind)).toEqual(['numberClose']);
});

test('"CIN" alone does not break', () => {
  expect(['noMatch', 'needMore']).toContain(search('CIN').type);
  expect(['noMatch', 'needMore']).toContain(search('CIN:').type);
});
