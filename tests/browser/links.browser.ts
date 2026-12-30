import { expect, test } from 'vitest';
import { goBack, heading, HOME, open, typed } from './page.ts';

test('the page is in the /company-search/ folder, and every file loads from there', async () => {
  const page = await open();
  const failed: string[] = [];
  const asked: string[] = [];
  page.on('response', (response) => {
    asked.push(response.url());
    if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`);
  });
  await page.goto(HOME);
  await page.waitForSelector('#query');
  expect(asked.length).toBeGreaterThan(2);
  expect(asked.every((url) => url.includes('/company-search/'))).toBe(true);
  expect(failed).toEqual([]);
});

test('a shared link opens the same search and filters, and so does refresh', async () => {
  const page = await open('?q=Yashodeep+Agro&state=Delhi');
  for (const time of ['shared link', 'after refresh']) {
    expect(await typed(page), time).toBe('Yashodeep Agro');
    expect(await heading(page), time).toBe('2 companies shown');
    expect(await page.locator('.tag').count(), time).toBe(1);
    await page.reload();
    await page.waitForSelector('#query');
  }
});

test('searching and going Back stays in the folder', async () => {
  const page = await open();
  await page.click('.example');
  expect(page.url()).toBe(`${HOME}?q=vasundhara+steel`);
  await goBack(page);
  expect(page.url()).toBe(HOME);
  await page.fill('#query', 'agro');
  await page.click('.search-clear');
  expect(page.url()).toBe(HOME);
});
