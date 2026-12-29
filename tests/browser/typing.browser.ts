import { expect, test } from 'vitest';
import { goBack, HOME, heading, open, typed } from './page.ts';

test('Back straight after typing returns to the first screen, not to another site', async () => {
  const page = await open();
  await page.locator('#query').pressSequentially('zephyrus', { delay: 20 });
  await goBack(page);
  expect(page.url()).toBe(HOME);
  expect(await heading(page)).toBe('Try an example');
});

test('one Back returns to the first screen, even after typing slowly with pauses', async () => {
  const page = await open();
  for (const part of ['yash', 'odeep', ' agro']) {
    await page.locator('#query').pressSequentially(part, { delay: 20 });
    await page.waitForTimeout(700);
  }
  expect(page.url()).toBe(`${HOME}?q=yashodeep+agro`);
  await goBack(page);
  expect(await heading(page)).toBe('Try an example');
  expect(await typed(page)).toBe('');
});

test('Forward brings back the whole search', async () => {
  const page = await open();
  await page.locator('#query').pressSequentially('agro', { delay: 20 });
  await page.waitForTimeout(700);
  await goBack(page);
  await page.goForward();
  expect(await typed(page)).toBe('agro');
});

test('typing after an example: Back returns to the example', async () => {
  const page = await open();
  await page.click('.example');
  await page.fill('#query', 'agro');
  await goBack(page);
  expect(await typed(page)).toBe('vasundhara steel');
});

test('a filter ticked right after typing: Back removes the filter and keeps the full search', async () => {
  const page = await open('', { viewport: { width: 1440, height: 900 } });
  await page.locator('#query').pressSequentially('yashodeep', { delay: 5 });
  await page.locator('aside').getByLabel('Delhi').check();
  await goBack(page);
  expect(await typed(page)).toBe('yashodeep');
  expect(await page.locator('aside').getByLabel('Delhi').isChecked()).toBe(false);
});
