import { expect, test } from 'vitest';
import { heading, HOME, open } from './page.ts';

const size = (width: number, height: number) => ({ viewport: { width, height } });

test('shows 4 examples, and the last one shows the look-alike warning', async () => {
  const page = await open();
  expect(await page.locator('.example strong').allTextContents()).toEqual([
    'vasundhara steel',
    'Everline Foods',
    'U84481UP1999PTC159184',
    'Yashodeep Agro Private Limited',
  ]);
  const last = page.locator('.example').last();
  expect(await last.textContent()).toContain('A name shared by 4 companies');
  await last.click();
  expect(await page.textContent('.warning')).toBe('4 companies share this name. Compare the state and date.');
});

test('every example finds companies', async () => {
  for (let i = 0; i < 4; i++) {
    const page = await open();
    await page.locator('.example').nth(i).click();
    expect(await heading(page)).toMatch(/^\d+ (company|companies) found$/);
  }
});

test.each([
  [360, 740, 1],
  [768, 1024, 2],
  [1024, 640, 4],
  [1440, 900, 4],
])('%s wide: the examples are in the right number of columns', async (width, height, columns) => {
  const page = await open('', size(width, height));
  const boxes = await page.locator('.example').evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().toJSON()));
  expect(new Set(boxes.map((box) => Math.round(box.left))).size).toBe(columns);
  // Cards in the same row have the same height.
  for (const box of boxes) {
    const row = boxes.filter((other) => other.top === box.top);
    expect(row.every((other) => Math.abs(other.height - box.height) < 1)).toBe(true);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
});

test('laptop: the company number stays on one line, even on a small laptop', async () => {
  const page = await open('', size(1024, 640));
  expect(await page.locator('.example strong').nth(2).evaluate((e) => e.getBoundingClientRect().height)).toBeLessThan(30);
});

test('small laptop: the examples can be seen without scrolling', async () => {
  const page = await open('', size(1366, 640));
  const bottom = await page.locator('.example').last().evaluate((e) => e.getBoundingClientRect().bottom);
  expect(bottom).toBeLessThanOrEqual(640);
});

test('an example changes on hover, and shows a clear line on keyboard focus', async () => {
  const page = await open('', size(1440, 900));
  const card = page.locator('.example').first();
  const look = () => card.evaluate((e) => {
    const { backgroundColor, boxShadow, outlineStyle, outlineWidth, cursor } = getComputedStyle(e);
    return { fill: backgroundColor + boxShadow, line: `${outlineStyle} ${outlineWidth}`, cursor };
  });
  const before = await look();
  expect(before.cursor).toBe('pointer');
  await card.hover();
  expect((await look()).fill).not.toBe(before.fill);
  await page.focus('#query');
  await page.keyboard.press('Tab');
  expect((await look()).line).toBe('solid 3px');
});

test('the tab title, icon and link preview are there, and the icon files exist', async () => {
  const page = await open();
  expect(await page.title()).toBe('Company Search: find the right company');
  const meta = (name: string) => page.getAttribute(`meta[property="${name}"]`, 'content');
  expect(await meta('og:title')).toBe('Find the right company, even if you type the name wrong');
  expect(await meta('og:description')).toMatch(/made up/);
  for (const rel of ['icon', 'apple-touch-icon']) {
    const href = await page.getAttribute(`link[rel="${rel}"]`, 'href');
    const answer = await page.request.get(new URL(href!, HOME).href);
    expect(answer.headers()['content-type'], rel).toMatch(/^image\//);
  }
});
