import { expect, test } from 'vitest';
import { formatCapital, formatDate } from '../src/format/format.ts';

test.each([
  [14200000, '₹1.42 crore'],
  [10000000, '₹1 crore'],
  [49900000, '₹4.99 crore'],
  [9900000, '₹99 lakh'],
  [200000, '₹2 lakh'],
  [1250000, '₹12.5 lakh'],
  [50000, '₹50,000'],
])('%i rupees is shown as %s', (rupees, text) => {
  expect(formatCapital(rupees)).toBe(text);
});

test.each([
  ['2023-07-22', '22 Jul 2023'],
  ['1999-02-04', '4 Feb 1999'],
  ['2004-09-30', '30 Sep 2004'],
])('%s is shown as %s', (date, text) => {
  expect(formatDate(date)).toBe(text);
});
