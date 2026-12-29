import { describe, expect, test } from 'vitest';
import { cardLabels, noteAbove } from '../src/search/explain.ts';
import { find, search } from './helpers.ts';

const note = (query: string) => noteAbove(search(query), query);

/** [company name, label] for each result that has a label. */
const labelled = (query: string) => {
  const results = find(query);
  const labels = cardLabels(results);
  return results.flatMap(({ company }) => {
    const label = labels.get(company.number);
    return label ? [[company.name, label]] : [];
  });
};

describe('one line above the results', () => {
  test.each([
    ['everyliny', 'Showing results for “Everline”. You typed “everyliny”.'],
    ['  vasundhara steel ', 'Showing results for “Vasundhra Steel”. You typed “vasundhara steel”.'],
    ['yashodepagro', 'Showing results for “Yashodeep Agro”. You typed “yashodepagro”.'],
  ])('"%s": says what was corrected', (query, text) => {
    expect(note(query)).toBe(text);
  });

  test.each(['Yashodeep Agro', 'yasho', 'blue peak', 'agro yashodeep', 'yashodeep agro pvt ltd'])(
    '"%s": no line, because no spelling was corrected',
    (query) => {
      expect(note(query)).toBeNull();
    },
  );

  test('company numbers: says when the number is only close, or only part', () => {
    expect(note('U91543WB1991PTC100412')).toBe('No company has exactly this number. This one differs by one character.');
    expect(note('100411')).toBe('Matched by part of the company number.');
    expect(note('U91543WB1991PTC100411')).toBeNull();
  });
});

describe('labels on results', () => {
  test('"Westbrooke Healthcare": the current name and the old name are told apart', () => {
    expect(labelled('Westbrooke Healthcare')).toEqual([
      ['Westbrooke Healthcare Private Limited', 'Current name'],
      ['Aarohan Logistics Private Limited', 'Old name: Westbrooke Healthcare Private Limited'],
    ]);
  });

  test('"Everline Foods": an old name is always labelled, as written in the file', () => {
    expect(labelled('Everline Foods')).toEqual([
      ['Quillon Agro India Private Limited', 'Old name: Everline Foods Pvt Ltd'],
    ]);
  });

  test.each(['Yashodeep Agro', 'vasundhara steel', 'Bluepeak Trading', '1997'])(
    '"%s": no labels, because they would all say the same',
    (query) => {
      expect(labelled(query)).toEqual([]);
    },
  );

  test('"everyliny": every old-name match is labelled, and "Similar spelling" is on none', () => {
    const labels = labelled('everyliny').map(([, label]) => label!);
    expect(labels.filter((label) => label.startsWith('Old name: Everline')).length).toBe(
      find('everyliny').filter((r) => r.kind === 'oldNameSimilar').length,
    );
    expect(labels.every((label) => label === 'Current name' || label.startsWith('Old name: '))).toBe(true);
  });
});
