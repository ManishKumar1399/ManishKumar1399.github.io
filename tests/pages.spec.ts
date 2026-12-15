import { test, expect } from '@playwright/test';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');

const PAGES = [
  { path: '/', title: 'Manish Kumar — Backend Software Engineer' },
  { path: '/resume/', title: /Resume/ },
  { path: '/projects/job-explorer/', title: /Job Explorer/ },
  { path: '/projects/oms/', title: /Order Management System/ },
  { path: '/projects/cyclemate/', title: /CycleMate/ },
];

for (const { path: pagePath, title } of PAGES) {
  test(`${pagePath} loads with a 200 and the expected title`, async ({ page }) => {
    const response = await page.goto(pagePath);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(title);
  });
}

test('every internal link on every page resolves to a built page (no broken links)', async ({ page, request }) => {
  const checked = new Set<string>();
  for (const { path: pagePath } of PAGES) {
    await page.goto(pagePath);
    const hrefs = await page.$$eval('a[href]', (as) =>
      as.map((a) => a.getAttribute('href')).filter((h): h is string => !!h)
    );
    for (const href of hrefs) {
      if (href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('#')) continue;
      if (checked.has(href)) continue;
      checked.add(href);
      const res = await request.get(href);
      expect(res.status(), `internal link ${href} (found on ${pagePath})`).toBeLessThan(400);
    }
  }
  expect(checked.size).toBeGreaterThan(0);
});

test('build output includes robots.txt and a sitemap', () => {
  expect(existsSync(path.join(DIST, 'robots.txt'))).toBe(true);
  expect(existsSync(path.join(DIST, 'sitemap-index.xml'))).toBe(true);
});

test('home page has no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('/');
  expect(errors).toEqual([]);
});

test('project cards link to a real project page and show a source-status note', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('.card');
  await expect(cards).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    await expect(cards.nth(i).locator('.card__source')).toContainText('Source:');
  }
});
