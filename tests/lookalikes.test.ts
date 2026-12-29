import { expect, test } from 'vitest';
import { findLookalikes } from '../src/lookalikes/lookalikes.ts';
import { companies, find } from './helpers.ts';

const groupsFor = (query: string) => findLookalikes(find(query).map((r) => r.company));

test('"Yashodeep Agro Private Limited": 4 share the name, and Yashodeep Agro Limited is not one of them', () => {
  const group = groupsFor('Yashodeep Agro Private Limited')[0]!;
  expect(group.companies.map((c) => c.name)).toEqual(Array(4).fill('Yashodeep Agro Private Limited'));
  expect(group.warning).toBe(
    '4 companies share this name. Check the state, year and company number before you choose.',
  );
});

test('"Bluepeak Trading": the two West Bengal companies can be told apart', () => {
  const [group] = groupsFor('Bluepeak Trading');
  expect(group!.companies.map((c) => c.incorporated.slice(0, 4)).sort()).toEqual(['1993', '2000']);
  expect(group!.differs).toEqual(['year', 'status', 'capital']);
  expect(group!.warning).toBe(
    '2 companies share this name. Check the year, status and company number before you choose.',
  );
});

test('the two Everline Agro companies: same state and year, so it points to status and full date', () => {
  const [group] = groupsFor('Everline Agro Private Limited');
  expect(group!.companies.map((c) => c.number).sort()).toEqual(['U55060GJ1987PTC151649', 'U97818GJ1987PTC174665']);
  expect(group!.differs).toEqual(['date', 'status', 'capital']);
  expect(group!.warning).toBe(
    '2 companies share this name. Check the full date, status and company number before you choose.',
  );
});

test('"(India)" and "India" count as the same name', () => {
  const grouped = findLookalikes(companies).flatMap((group) => group.companies);
  expect(grouped).toHaveLength(321);
});

test('a name used once gets no warning', () => {
  expect(groupsFor('Yashodeep Agro Limited').flatMap((g) => g.companies.map((c) => c.name))).not.toContain(
    'Yashodeep Agro Limited',
  );
});
