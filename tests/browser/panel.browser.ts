import { expect, test } from 'vitest';
import { goBack, heading, open, typed } from './page.ts';

const openPanel = async (link: string) => {
  const page = await open(link);
  await page.click('.small-screen-filters > .button');
  await page.waitForSelector('dialog[open]');
  return page;
};
const panels = (page: Awaited<ReturnType<typeof open>>) => page.locator('dialog[open]').count();

test('Back closes the panel and stays on the same search', async () => {
  const page = await openPanel('?q=agro');
  await goBack(page);
  expect(await panels(page)).toBe(0);
  expect(await typed(page)).toBe('agro');
  expect(await page.evaluate(() => document.activeElement!.textContent)).toBe('Filters');
});

test('Back closes the panel and keeps the filters ticked in it; the next Back removes them', async () => {
  const page = await openPanel('?q=agro');
  await page.locator('dialog').getByLabel('Delhi').check();
  await page.locator('dialog').getByLabel('Active').check();
  await goBack(page);
  expect(await panels(page)).toBe(0);
  expect(await page.locator('.tag').count()).toBe(2);
  expect(page.url()).toContain('state=Delhi&status=Active');
  await goBack(page);
  expect(await page.locator('.tag').count()).toBe(0);
  expect(await heading(page)).toBe('59 companies found');
});

test.each(['button', 'Escape', 'outside'])('closing the panel by %s leaves no extra Back step', async (how) => {
  const page = await open();
  await page.click('.example');
  await page.click('.small-screen-filters > .button');
  await page.waitForSelector('dialog[open]');
  if (how === 'button') await page.click('.panel-actions .button-main');
  if (how === 'Escape') await page.keyboard.press('Escape');
  if (how === 'outside') await page.mouse.click(180, 5);
  await page.waitForTimeout(200);
  expect(await panels(page)).toBe(0);
  expect(await heading(page)).toBe('4 companies found');
  await goBack(page);
  expect(await heading(page)).toBe('Try an example');
});

test('the panel can be opened again after Back', async () => {
  const page = await openPanel('?q=agro');
  await goBack(page);
  await page.click('.small-screen-filters > .button');
  await page.waitForSelector('dialog[open]');
  await goBack(page);
  expect(await panels(page)).toBe(0);
  expect(await typed(page)).toBe('agro');
});
