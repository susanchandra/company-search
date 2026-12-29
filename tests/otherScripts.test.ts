import { expect, test } from 'vitest';
import { noteAbove } from '../src/search/explain.ts';
import { find, numbers, search } from './helpers.ts';

const note = (query: string) => noteAbove(search(query), query);

test.each(['यशोदीप एग्रो', 'यशोदीप', 'दिल्ली', 'யசோதீப்', 'यशोदीप एग्रो 😀 '.repeat(40)])(
  '"%s": asks for English letters',
  (query) => {
    expect(search(query)).toEqual({ type: 'notEnglish' });
  },
);

test('Hindi digits are read as numbers', () => {
  expect(numbers(find('१००४११'))).toEqual(['U91543WB1991PTC100411']);
  expect(note('१००४११')).toBe('Matched by part of the company number.');
});

test('"Yashodeep एग्रो": shows Yashodeep, and says the Hindi word was not used', () => {
  expect(numbers(find('Yashodeep एग्रो'))).toEqual(numbers(find('Yashodeep')));
  expect(note('Yashodeep एग्रो')).toBe('“एग्रो” was not used. Please type the whole name in English letters.');
});

test('says both when a word was corrected and another was not used', () => {
  expect(note('Yashodep एग्रो')).toBe(
    'Showing results for “Yashodeep”. You typed “Yashodep एग्रो”. “एग्रो” was not used. Please type the whole name in English letters.',
  );
});

test('also says so when nothing matched', () => {
  expect(search('zzqx एग्रो').type).toBe('noMatch');
  expect(note('zzqx एग्रो')).toMatch(/^“एग्रो” was not used\./);
});

test('many unused words are not all repeated', () => {
  expect(note(`Yashodeep ${'एग्रो '.repeat(30)}`)).toBe(
    'Some words were not used. Please type the whole name in English letters.',
  );
});

test.each(['!!!', '&', '@#$%^&*()', '😀', '...'])('"%s": only symbols, so it asks for a name or number', (query) => {
  expect(search(query)).toEqual({ type: 'onlySymbols' });
});

test('English searches with symbols or accents get no extra note', () => {
  for (const query of ['Yashodeep & Agro', 'yashodeep 😀 agro', '"Yashodeep Agro"']) expect(note(query), query).toBeNull();
  expect(note('Yáshodeep Agro')).not.toMatch(/not used/);
});
