import { describe, expect, test } from 'vitest';
import { STATES } from '../src/data/company.ts';
import { MATCH_KINDS } from '../src/search/types.ts';
import { companies, find, names, numbers, search } from './helpers.ts';

const YASHODEEP_AGRO = [
  'U49764DL2015PTC170829',
  'U80156RJ2000PTC102055',
  'U88446RJ1997PTC180419',
  'U20269DL1985PTC126715',
];
const QUILLON_AGRO = 'U91543WB1991PTC100411';

const kindOf = (query: string, number: string) => {
  const result = find(query).find((r) => r.company.number === number);
  return result ? result.kind : 'not found';
};

describe('names', () => {
  test('"vasundhara steel": the 4 Vasundhra Steels companies come first', () => {
    const first4 = find('vasundhara steel').slice(0, 4);
    expect(numbers(first4).sort()).toEqual([
      'U37014TN1989PTC105069',
      'U44070UP2023PTC172199',
      'U71451TN2007PTC138908',
      'U91585RJ2016PTC180008',
    ]);
    expect(first4.map((r) => r.kind)).toEqual(Array(4).fill('nameSimilar'));
  });

  test('"Yashodeep Agro Private Limited": 4 exact matches first, Active first then newest', () => {
    const results = find('Yashodeep Agro Private Limited');
    expect(numbers(results).slice(0, 4)).toEqual(YASHODEEP_AGRO);
    expect(results.filter((r) => r.kind === 'nameExact')).toHaveLength(4);
  });

  test('identical names: Active first, even when another status is newer', () => {
    const results = find('Quillon Agro Private Limited').filter((r) => r.kind === 'nameExact');
    const expected = [...results].sort(
      (a, b) =>
        Number(b.company.status === 'Active') - Number(a.company.status === 'Active') ||
        b.company.incorporated.localeCompare(a.company.incorporated),
    );
    expect(results).toHaveLength(2);
    expect(results).toEqual(expected);
  });

  test.each(['yashodeepagro', 'agro yashodeep'])('"%s" finds the Yashodeep Agro companies', (query) => {
    expect(numbers(find(query))).toEqual(expect.arrayContaining(YASHODEEP_AGRO));
    expect(names(find(query)).every((name) => name.startsWith('Yashodeep Agro'))).toBe(true);
  });

  test('"Bluepeak Trading": both West Bengal companies show', () => {
    expect(numbers(find('Bluepeak Trading'))).toEqual(
      expect.arrayContaining(['U15116WB1993PTC101096', 'U97771WB2000PTC128496']),
    );
  });

  test('"Udayan Textiles": no Indrayani Textiles company above an Udayan Textiles company', () => {
    const list = find('Udayan Textiles').map((r) => `${r.company.name} | ${r.company.oldName}`);
    const lastUdayan = list.findLastIndex((text) => text.includes('Udayan Textiles'));
    const firstIndrayani = list.findIndex((text) => text.includes('Indrayani Textiles'));
    expect(list.filter((text) => text.includes('Udayan Textiles'))).toHaveLength(4);
    expect(firstIndrayani === -1 || firstIndrayani > lastUdayan).toBe(true);
  });

  test('"(India)", "India", "Pvt Ltd" and "Private Limited" are read the same way', () => {
    const expected = numbers(find('Indrayani Textiles (India) Private Limited'));
    expect(numbers(find('INDRAYANI  textiles india pvt. ltd.'))).toEqual(expected);
    expect(expected[0]).toBe('U88166TG2004PTC165212');
  });

  test('"India" not typed: names without India come first', () => {
    const distinct = (query: string) => [...new Set(names(find(query)))];
    expect(distinct('Yashodeep Agro')).toEqual([
      'Yashodeep Agro Limited',
      'Yashodeep Agro Private Limited',
      'Yashodeep Agro India Limited',
      'Yashodeep Agro India Private Limited',
    ]);
    expect(distinct('vasundhara steel')).toEqual([
      'Vasundhra Steels Private Limited',
      'Vasundhra Steels India Private Limited',
    ]);
  });

  test('"India" typed: names with India come first', () => {
    for (const query of ['Yashodeep Agro India', 'yashodeep agro (india)', 'india yashodeep agro']) {
      const hasIndia = names(find(query)).map((name) => name.includes('India'));
      expect(hasIndia, query).toEqual([true, true, false, false, false, false, false]);
    }
  });

  test('the India rule holds for every main name, and never beats a stronger match', () => {
    const mainNames = new Set(companies.map((c) => c.name.split(' ').slice(0, 2).join(' ')));
    for (const main of mainNames) {
      const current = find(main).filter((r) => r.kind === 'nameStarts');
      const plain = names(current).map((name) => name.includes('India'));
      expect(plain, main).toEqual([...plain].sort((a, b) => Number(a) - Number(b)));
      const ranks = find(main).map((r) => MATCH_KINDS.indexOf(r.kind));
      expect(ranks, main).toEqual([...ranks].sort((a, b) => a - b));
    }
  });

  test('results appear while the name is still being typed', () => {
    for (const query of ['yasho', 'yashodeep ag', 'yashodeep agro p', 'yashodeep agro private lim']) {
      expect(numbers(find(query)), query).toEqual(expect.arrayContaining(YASHODEEP_AGRO));
    }
  });
});

describe('old names', () => {
  test('"Westbrooke Healthcare": current name first, then old name', () => {
    const results = find('Westbrooke Healthcare');
    expect(numbers(results)).toEqual(['U84481UP1999PTC159184', 'U19826UP2022PTC129318']);
    expect(results.map((r) => r.kind)).toEqual(['nameStarts', 'oldNameStarts']);
  });

  test.each(['Everline Foods', 'Everline Foods Private Limited'])('"%s" finds Quillon Agro India', (query) => {
    expect(numbers(find(query))[0]).toBe(QUILLON_AGRO);
    expect(kindOf(query, QUILLON_AGRO)).toMatch(/^oldName(Starts|Exact)$/);
  });
});

describe('company numbers', () => {
  test.each(['u91543wb1991ptc100411', ' U91543 WB 1991 PTC 100411 '])('"%s" finds exactly that company', (query) => {
    expect(numbers(find(query))).toEqual([QUILLON_AGRO]);
    expect(kindOf(query, QUILLON_AGRO)).toBe('numberExact');
  });

  test('"100411" finds the same company by part of its number', () => {
    expect(numbers(find('100411'))).toEqual([QUILLON_AGRO]);
    expect(kindOf('100411', QUILLON_AGRO)).toBe('numberPart');
  });

  test.each([
    ['wrong', 'U91543WB1991PTC100412'],
    ['missing', 'U9543WB1991PTC100411'],
    ['swapped', 'U91534WB1991PTC100411'],
  ])('a full number with one %s character is a close match, not an exact one', (_mistake, query) => {
    expect(numbers(find(query))).toEqual([QUILLON_AGRO]);
    expect(kindOf(query, QUILLON_AGRO)).toBe('numberClose');
  });
});

describe('spelling mistakes', () => {
  test.each([
    ['zefyrus', 'Zephyrus'],
    ['kwillon', 'Quillon'],
  ])('"%s" finds the %s companies', (query, word) => {
    const results = find(query);
    const expected = companies.filter((c) => c.name.startsWith(word));
    expect(numbers(results.slice(0, expected.length)).sort()).toEqual(expected.map((c) => c.number).sort());
    expect(results[0]!.kind).toBe('nameSimilar');
    expect(results.every((r) => `${r.company.name} ${r.company.oldName}`.includes(word))).toBe(true);
  });

  test.each([
    ['blue peak', 'bluepeak'],
    ['lotus field', 'lotusfield'],
    ['west brooke', 'westbrooke'],
  ])('"%s" finds the same companies as "%s"', (split, joined) => {
    expect(find(split).length).toBeGreaterThan(5);
    expect(find(split)).toEqual(find(joined));
  });

  test('two wrong letters that fall between two names show "Did you mean", not a guess', () => {
    // 2 letters from Aarohan, 3 from Manthan.
    const outcome = search('aartahn');
    expect(outcome).toEqual({ type: 'noMatch', suggestions: ['Aarohan', 'Manthan'] });
  });

  test('a name that is too far off gives up to 3 suggestions that do find companies', () => {
    const outcome = search('zeffirus foods');
    if (outcome.type !== 'noMatch') return expect.fail(outcome.type);
    expect(outcome.suggestions[0]).toBe('Zephyrus Foods');
    expect(outcome.suggestions.length).toBeLessThanOrEqual(3);
    for (const suggestion of outcome.suggestions) expect(find(suggestion).length).toBeGreaterThan(0);
  });

  test.each([
    ['pravatya textiles', 'Parvatiya Textiles'],
    ['airoran agro', 'Aarohan Agro'],
    ['indaani textiles', 'Indrayani Textiles'],
    ['indaani foods', 'Indrayani Foods'],
  ])('"%s" never shows a different company', (query, meant) => {
    const outcome = search(query);
    if (outcome.type === 'results') expect(names(outcome.results).every((name) => name.startsWith(meant))).toBe(true);
    else expect(outcome).toMatchObject({ type: 'noMatch', suggestions: expect.arrayContaining([meant]) });
  });

  test('a stray letter does not change the first suggestion', () => {
    const outcome = search('Girnar Infra e(India) Limited');
    expect(outcome.type === 'noMatch' && outcome.suggestions[0]).toBe('Girnar Infra');
  });

  test('an exact match is never below a spelling match', () => {
    for (const company of companies) {
      const kinds = find(company.name).map((r) => r.kind);
      expect(kinds[0]).toBe('nameExact');
      expect(kinds.some((kind) => kind.endsWith('Similar'))).toBe(false);
    }
  });
});

describe('a state name in the search', () => {
  test.each(['yashodeep agro delhi', 'Delhi Yashodeep Agro', 'yashodeep agro, DELHI'])(
    '"%s" offers Yashodeep Agro in Delhi, and not Devgiri Agro',
    (query) => {
      expect(search(query)).toEqual({
        type: 'noMatch',
        suggestions: ['Yashodeep Agro'],
        inState: { name: 'Yashodeep Agro', state: 'Delhi' },
      });
    },
  );

  test('works for all 10 states, including two-word names', () => {
    for (const state of Object.values(STATES)) {
      expect(search(`yashodeep agro ${state}`), state).toMatchObject({
        inState: { name: 'Yashodeep Agro', state },
      });
    }
  });

  test('offers no state button when the rest of the search finds nothing', () => {
    expect(search('zzqx blorptang delhi')).toEqual({ type: 'noMatch', suggestions: [] });
    expect(search('zeffirus foods delhi')).toMatchObject({ suggestions: expect.arrayContaining(['Zephyrus Foods']) });
    expect(search('zeffirus foods delhi')).not.toHaveProperty('inState');
  });

  test.each(['delhi', 'private limited delhi'])('"%s" alone suggests no company', (query) => {
    expect(search(query)).toEqual({ type: 'noMatch', suggestions: [] });
  });

  test('a year gets nothing special', () => {
    expect(search('yashodeep agro 2015')).toEqual({ type: 'noMatch', suggestions: ['Yashodeep Agro'] });
  });
});

describe('empty, vague and bad input', () => {
  test.each(['', '   ', '\n\t'])('empty input %j is the starting screen', (query) => {
    expect(search(query)).toEqual({ type: 'empty' });
  });

  test.each(['Private Limited', 'pvt ltd', 'India', 'a', '...', '12'])('"%s" asks for more', (query) => {
    expect(search(query)).toEqual({ type: 'needMore' });
  });

  test('"zzqx blorptang" matches nothing and makes no wild guesses', () => {
    expect(search('zzqx blorptang')).toEqual({ type: 'noMatch', suggestions: [] });
  });

  test('"<script>alert(1)</script>" matches nothing', () => {
    expect(search('<script>alert(1)</script>').type).toBe('noMatch');
  });

  test.each([
    ['one long word', 'x'.repeat(500)],
    ['a repeated name', 'yashodeepagro'.repeat(39).slice(0, 500)],
    ['many words', 'yashodep agr '.repeat(39).slice(0, 500)],
    ['many digits', '1'.repeat(500)],
  ])('500 characters (%s) is quickly answered as too long', (_what, query) => {
    const start = performance.now();
    expect(search(query)).toEqual({ type: 'tooLong' });
    expect(performance.now() - start).toBeLessThan(100);
  });

  test('the limit is 100 letters and digits; spaces do not count', () => {
    expect(search('x'.repeat(100)).type).toBe('noMatch');
    expect(search('x'.repeat(101)).type).toBe('tooLong');
    expect(find(`yashodeep${' '.repeat(500)}agro`)).toEqual(find('yashodeep agro'));
  });

  test('the slowest kind of search, long and misspelt with no spaces, is still quick', () => {
    const start = performance.now();
    expect(names(find('yashodepagro'.repeat(8))).every((name) => name.startsWith('Yashodeep Agro'))).toBe(true);
    expect(performance.now() - start).toBeLessThan(100);
  });
});

test('two mistakes in joined words are offered as "Did you mean", not guessed', () => {
  expect(search('yashodepagr')).toMatchObject({ type: 'noMatch' });
  expect(numbers(find('yashodepagro'))).toEqual(expect.arrayContaining(YASHODEEP_AGRO));
});
