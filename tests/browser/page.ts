import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright-core';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { FOLDER, PORT } from './port.ts';

export const HOME = `http://localhost:${PORT}${FOLDER}`;
export const PHONE: BrowserContextOptions = { viewport: { width: 360, height: 740 }, hasTouch: true };

let browser: Browser;
beforeAll(async () => {
  // Uses the Edge that comes with Windows. Change to "chrome" on a computer without Edge.
  browser = await chromium.launch({ channel: 'msedge' });
});
// Windows left open slow down the next tests.
afterEach(() => Promise.all(browser.contexts().map((window) => window.close())));
afterAll(() => browser.close());

/** Opens a new tab at about:blank and then our page, so leaving the site can be noticed. */
export async function open(link = '', options: BrowserContextOptions = PHONE): Promise<Page> {
  const page = await (await browser.newContext(options)).newPage();
  await page.goto(HOME + link);
  return page;
}

export const heading = (page: Page) => page.textContent('h2');
export const typed = (page: Page) => page.inputValue('#query');
export const goBack = async (page: Page) => {
  await page.evaluate(() => history.back());
  await page.waitForTimeout(150);
};
