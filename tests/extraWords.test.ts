import { expect, test } from 'vitest';
import { find, numbers, search } from './helpers.ts';

const same = (query: string, plain: string) => expect(numbers(find(query)), query).toEqual(numbers(find(plain)));

test('"M/s" at the start is ignored', () => {
  same('M/s Yashodeep Agro', 'Yashodeep Agro');
  same('m/s. yashodeep agro pvt. ltd.', 'yashodeep agro pvt ltd');
  same('M / S Yashodeep Agro', 'Yashodeep Agro');
});

test('"M/s" anywhere else is not ignored', () => {
  expect(search('Yashodeep M/s Agro').type).toBe('noMatch');
});

test('"The" and "Co" are ignored as whole words, when there are other words', () => {
  same('The Yashodeep Agro', 'Yashodeep Agro');
  same('Yashodeep Agro Co', 'Yashodeep Agro');
  same('Yashodeep Agro & Co. Pvt. Ltd.', 'Yashodeep Agro Pvt Ltd');
  same('M/s The Yashodeep Agro Co', 'Yashodeep Agro');
});

test('words that only start with "the" or "co" are not ignored', () => {
  expect(search('Yashodeep Agro Company').type).toBe('noMatch');
  expect(search('Theyashodeep Coagro').type).toBe('noMatch');
});

test('typed alone, these words are treated as a normal search and nothing breaks', () => {
  for (const query of ['co', 'the', 'the co']) expect(search(query).type, query).toBe('noMatch');
  for (const query of ['M/s', 'm/s.', 'The Private Limited']) expect(search(query).type, query).toBe('needMore');
});

test('spelling and state help still work with these words', () => {
  expect(search('M/s Yashodep Agro')).toMatchObject({ type: 'results', corrected: 'Yashodeep Agro' });
  expect(search('The Yashodeep Agro Delhi')).toMatchObject({ inState: { name: 'Yashodeep Agro', state: 'Delhi' } });
});
