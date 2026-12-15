import { test, expect } from '@playwright/test';

// Relative-luminance / WCAG contrast ratio, computed from on-page rendered
// colors rather than hand-copied hex values, so this stays accurate if a
// token ever changes.
function contrastRatio(rgb1: string, rgb2: string): number {
  const toLin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const lum = (rgb: string) => {
    const [r, g, b] = rgb.match(/\d+/g)!.map(Number);
    return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  };
  const l1 = lum(rgb1);
  const l2 = lum(rgb2);
  const [lighter, darker] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (lighter + 0.05) / (darker + 0.05);
}

for (const theme of ['light', 'dark'] as const) {
  test(`body text and muted text meet WCAG AA contrast in ${theme} mode`, async ({ page }) => {
    await page.goto('/');
    if (theme === 'dark') await page.click('#theme-toggle');

    const { text, muted, bg } = await page.evaluate(() => {
      const cs = getComputedStyle(document.documentElement);
      const probe = (v: string) => {
        const d = document.createElement('div');
        d.style.color = v;
        document.body.appendChild(d);
        const rgb = getComputedStyle(d).color;
        d.remove();
        return rgb;
      };
      return {
        text: probe(cs.getPropertyValue('--color-text').trim()),
        muted: probe(cs.getPropertyValue('--color-text-muted').trim()),
        bg: probe(cs.getPropertyValue('--color-bg').trim()),
      };
    });

    expect(contrastRatio(text, bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(muted, bg)).toBeGreaterThanOrEqual(4.5);
  });
}

test('heading order is sequential (no skipped levels) on the home page', async ({ page }) => {
  await page.goto('/');
  const levels = await page.$$eval('h1, h2, h3, h4', (els) => els.map((el) => Number(el.tagName[1])));
  for (let i = 1; i < levels.length; i++) {
    expect(levels[i] - levels[i - 1], `heading jump at index ${i} (${levels[i - 1]} -> ${levels[i]})`).toBeLessThanOrEqual(1);
  }
});

test('every <img> on every page declares width and height', async ({ page }) => {
  for (const path of ['/', '/resume/', '/projects/job-explorer/', '/projects/oms/', '/projects/cyclemate/']) {
    await page.goto(path);
    const missing = await page.$$eval('img', (imgs) =>
      imgs.filter((img) => !img.getAttribute('width') || !img.getAttribute('height')).map((img) => img.src)
    );
    expect(missing, path).toEqual([]);
  }
});

test('the hero graphic is marked decorative (aria-hidden) so it is skipped by assistive tech', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero__graphic svg')).toHaveAttribute('aria-hidden', 'true');
});
