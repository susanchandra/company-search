import { expect, test } from 'vitest';
import { HOME, open } from './page.ts';

const HEADING = 'Find the right company, even if you type the name wrong';

test('the heading and "Loading" show before the page code arrives', async () => {
  const page = await open();
  await page.route('**/*.js', () => {}); // Never answers.
  await page.goto(HOME, { waitUntil: 'commit' });
  await page.waitForSelector('h1');
  expect(await page.textContent('h1')).toBe(HEADING);
  expect(await page.innerText('body')).toContain('Loading');
});

test('if the page code fails to load, it says what to do', async () => {
  const page = await open();
  await page.route('**/*.js', (route) => route.abort());
  await page.goto(HOME);
  await page.waitForTimeout(100);
  const text = await page.innerText('body');
  expect(text).toContain('The search could not load. Check your internet, then reload the page.');
  expect(text).not.toContain('Loading');
});

test('without JavaScript, it says that it is needed', async () => {
  const page = await open('', { javaScriptEnabled: false });
  expect(await page.innerText('body')).toContain('This page needs JavaScript');
});

test('once loaded, the loading text is gone and there is one heading', async () => {
  const page = await open();
  await page.waitForSelector('#query');
  expect(await page.innerText('body')).not.toContain('Loading');
  expect(await page.locator('h1').allTextContents()).toEqual([HEADING]);
});

test('tools that do not run JavaScript read no error, only that JavaScript is needed', async () => {
  const page = await open();
  const html = await (await page.request.get(HOME)).text();
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '');
  expect(text).not.toContain('could not load');
  expect(text).toContain('This page needs JavaScript');
});
