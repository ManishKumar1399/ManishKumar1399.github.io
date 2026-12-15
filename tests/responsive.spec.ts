import { test, expect } from '@playwright/test';

const WIDTHS = [360, 390, 768, 1024, 1280, 1440];
const PAGES = ['/', '/resume/', '/projects/job-explorer/', '/projects/oms/', '/projects/cyclemate/'];

for (const width of WIDTHS) {
  test(`no horizontal overflow at ${width}px on every page`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of PAGES) {
      await page.goto(path);
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth, `${path} at ${width}px`).toBeLessThanOrEqual(clientWidth + 1);
    }
  });
}

test('mobile nav row scrolls horizontally within its own box instead of widening the page', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const nav = page.locator('.site-nav');
  const scrollWidth = await nav.evaluate((el) => el.scrollWidth);
  const clientWidth = await nav.evaluate((el) => el.clientWidth);
  expect(scrollWidth).toBeGreaterThan(clientWidth); // content overflows the box...
  const docScrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  const viewportWidth = await page.evaluate(() => document.documentElement.clientWidth);
  expect(docScrollWidth).toBeLessThanOrEqual(viewportWidth + 1); // ...but the page itself never does
});

test('hero shows the name before the graphic on mobile (copy leads, not the decoration)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const h1Top = await page.locator('.hero h1').evaluate((el) => el.getBoundingClientRect().top);
  const graphicTop = await page.locator('.hero__graphic').evaluate((el) => el.getBoundingClientRect().top);
  expect(h1Top).toBeLessThan(graphicTop);
});

test('project cards lay out in three columns at 1280px with no orphan row', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const cards = page.locator('.card-grid .card');
  const tops = await cards.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1); // all 3 cards share one row
});
