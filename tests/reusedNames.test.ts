import { expect, test } from 'vitest';
import { nameKey } from '../src/search/normalise.ts';
import { companies, find } from './helpers.ts';

// A company changed its name, and the old name is now another company's current name.
const reused = companies.filter(
  ({ oldName }) => oldName && companies.some((other) => nameKey(other.name) === nameKey(oldName)),
);

test('an old name that another company uses now: shows both, the current name first', () => {
  expect(reused.length).toBe(53);
  for (const company of reused) {
    const results = find(company.oldName!);
    const position = results.findIndex((result) => result.company === company);
    expect(results[position]?.kind, company.oldName!).toBe('oldNameExact');

    const usesItNow = companies.filter((other) => nameKey(other.name) === nameKey(company.oldName!));
    const above = results.slice(0, position).filter((result) => result.kind === 'nameExact');
    expect(above.map((result) => result.company.number).sort()).toEqual(usesItNow.map((other) => other.number).sort());
  }
});
