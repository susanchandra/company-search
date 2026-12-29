import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { parseCompanies } from '../src/data/parseCompanies.ts';

const csv = readFileSync('data/companies.csv', 'utf8');
const [header, row] = csv.split(/\r?\n/) as [string, string];
const parse = (changed: string) => () => parseCompanies(`${header}\n${changed}\n`);

test('reads all 600 companies', () => {
  expect(parseCompanies(csv)).toHaveLength(600);
});

test.each([
  ['a missing value', row.replace(',14200000', '')],
  ['a bad company number', row.replace('U63241', 'X63241')],
  ['a state that does not match the number', row.replace('Uttar Pradesh', 'Kerala')],
  ['a year that does not match the number', row.replace('2023-07-22', '2022-07-22')],
  ['a date that does not exist', row.replace('2023-07-22', '2023-02-30')],
  ['an unknown status', row.replace('Strike Off', 'Closed')],
  ['a capital that is not a number', row.replace('14200000', 'lots')],
  ['a repeated company number', `${row}\n${row}`],
])('stops on %s and names the line', (_problem, changed) => {
  expect(parse(changed)).toThrow(/^Line [23]: /);
});
