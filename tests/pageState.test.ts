import { expect, test } from 'vitest';
import { readLink, writeLink, type PageState } from '../src/url/pageState.ts';

const full: PageState = {
  query: 'Yashodeep Agro (India) & Co',
  filters: { states: ['Tamil Nadu', 'Delhi'], statuses: ['Under Liquidation'] },
};
const start: PageState = { query: '', filters: { states: [], statuses: [] } };

test('a search with filters survives being put in a link and read back', () => {
  expect(readLink(writeLink(full))).toEqual(full);
});

test('the starting screen has a clean link', () => {
  expect(writeLink(start)).toBe('');
  expect(readLink('')).toEqual(start);
});

test('unknown or repeated filters in a link are ignored', () => {
  expect(readLink('?q=agro&state=Goa&state=Delhi&state=Delhi&status=Closed&x=1')).toEqual({
    query: 'agro',
    filters: { states: ['Delhi'], statuses: [] },
  });
});

test('a broken link does not crash', () => {
  expect(readLink('?q=%E0%A4%A&state=%')).toMatchObject({ filters: start.filters });
});
