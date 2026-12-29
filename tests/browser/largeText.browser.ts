import { expect, test } from 'vitest';
import { open } from './page.ts';

test.each([1.3, 1.5, 2])('text %s times larger on a phone: nothing goes off the side', async (times) => {
  for (const link of ['', '?q=Everline+Agro', '?q=yashodeep+agro+delhi', '?q=Everline+Foods&state=West+Bengal']) {
    const page = await open(link);
    await page.addStyleTag({ content: `html { font-size: ${16 * times}px !important }` });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), link).toBeLessThanOrEqual(360);
  }
});

test('text twice as large: there is room to read the search, and the filter panel fits', async () => {
  const page = await open('?q=Everline+Agro');
  await page.addStyleTag({ content: 'html { font-size: 32px !important }' });
  const room = await page.evaluate(() => {
    const input = document.querySelector<HTMLInputElement>('#query')!;
    const { paddingLeft, paddingRight } = getComputedStyle(input);
    return input.offsetWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
  });
  expect(room).toBeGreaterThan(110);
  await page.click('.small-screen-filters > .button');
  const fields = page.locator('.panel-fields');
  expect(await fields.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
});

test('normal text: state, date and status stay on one line and line up', async () => {
  const page = await open('?q=everline');
  const { rows, dateEnds } = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('li.company')];
    const box = (card: Element, part: string) => card.querySelector(part)!.getBoundingClientRect();
    return {
      rows: cards.map((card) => Math.abs(box(card, '.state').top - box(card, '.status').top)),
      dateEnds: new Set(cards.map((card) => Math.round(box(card, '.date').right))).size,
    };
  });
  expect(Math.max(...rows)).toBeLessThan(6);
  expect(dateEnds).toBe(1);
});
