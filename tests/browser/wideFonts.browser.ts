import type { Page } from 'playwright-core';
import { expect, test } from 'vitest';
import { open } from './page.ts';

// Phones use different fonts, and some are wider than the one on this computer.
const FONTS = {
  normal: '',
  wide: ':root { font-family: Verdana, "DejaVu Sans", sans-serif }',
  'very wide': ':root { font-family: Verdana, "DejaVu Sans", sans-serif; letter-spacing: 0.06em }',
};

/** Finds cards where the state, date or status touch, counting the colour around each one. */
const findTouching = (page: Page) =>
  page.evaluate(() => {
    const box = (part: Element) => {
      const marked = part.querySelector('.differs');
      const range = document.createRange();
      range.selectNodeContents(part.querySelector('.label') ?? marked ?? part.lastElementChild!);
      const shapes = [range.getBoundingClientRect(), part.querySelector('.label')?.getBoundingClientRect()].filter((r) => r !== undefined);
      const glow = marked ? 3 : 0;
      return {
        left: Math.min(...shapes.map((r) => r.left)) - glow,
        right: Math.max(...shapes.map((r) => r.right)) + glow,
        top: Math.min(...shapes.map((r) => r.top)),
        bottom: Math.max(...shapes.map((r) => r.bottom)),
      };
    };
    const touching: string[] = [];
    for (const card of document.querySelectorAll('li.company')) {
      const parts = ['.state', '.date', '.status'].map((name) => card.querySelector(name)!);
      const cardRight = card.getBoundingClientRect().right;
      parts.forEach((part, i) => {
        const a = box(part);
        if (a.right > cardRight) touching.push(`${part.textContent} leaves the card`);
        for (const other of parts.slice(i + 1)) {
          const b = box(other);
          const sameLine = a.top < b.bottom - 2 && b.top < a.bottom - 2;
          if (sameLine && b.left - a.right < 1) touching.push(`${part.textContent} | ${other.textContent}`);
        }
      });
    }
    return touching;
  });

for (const [font, css] of Object.entries(FONTS)) {
  test.each([320, 360, 412, 500, 640, 768, 1024, 1440])(`${font} font, %s wide: state, date and status never touch`, async (width) => {
    const page = await open('?q=Everline+Agro', { viewport: { width, height: 800 } });
    if (css) await page.addStyleTag({ content: css });
    expect(await findTouching(page)).toEqual([]);
    // Many companies, so every state and status is seen.
    await page.fill('#query', 'agro');
    expect([...new Set(await findTouching(page))]).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
