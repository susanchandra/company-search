import { expect, test } from 'vitest';
import { open, PHONE } from './page.ts';

test('the filter button and tags are in an area labelled "Filters"', async () => {
  const page = await open('?q=agro&state=Delhi');
  expect(await page.getByRole('region', { name: 'Filters' }).getByRole('button').count()).toBe(2);
});

test('high-contrast mode: the details that differ, and the status, have a visible outline', async () => {
  const page = await open('?q=Everline+Agro', { ...PHONE, forcedColors: 'active' });
  const outline = (selector: string) =>
    page.locator(selector).first().evaluate((e) => {
      const { outlineStyle, outlineColor } = getComputedStyle(e);
      return { outlineStyle, visible: outlineColor !== 'rgba(0, 0, 0, 0)' };
    });
  expect(await outline('.date .differs')).toEqual({ outlineStyle: 'solid', visible: true });
  expect(await outline('.warning')).toEqual({ outlineStyle: 'solid', visible: true });
});
