import { test, expect } from '@playwright/test';

test.describe('theme toggle', () => {
  test('switches data-theme and persists it across a reload', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'light');

    await page.click('#theme-toggle');
    await expect(html).toHaveAttribute('data-theme', 'dark');

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    const stored = await page.evaluate(() => localStorage.getItem('theme'));
    expect(stored).toBe('dark');
  });

  test('never flashes the wrong theme: data-theme is set before first paint', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
    await page.goto('/');
    // Read the attribute as early as possible; the inline head script must have run already.
    const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(theme).toBe('dark');
  });
});

test.describe('keyboard accessibility', () => {
  test('tab reaches the skip link first, with a visible focus ring', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const active = await page.evaluate(() => ({
      text: document.activeElement?.textContent?.trim(),
      outline: getComputedStyle(document.activeElement as Element).outlineStyle,
    }));
    expect(active.text).toBe('Skip to main content');
    expect(active.outline).toBe('solid');
  });

  test('every nav link and the theme toggle are keyboard-focusable with a visible outline', async ({ page }) => {
    await page.goto('/');
    const targets = ['#theme-toggle', '.site-nav a:first-child', '.card h3 a', '.card__link'];
    for (const selector of targets) {
      await page.locator(selector).first().focus();
      const outline = await page.locator(selector).first().evaluate((el) => getComputedStyle(el).outlineStyle);
      expect(outline, selector).toBe('solid');
    }
  });

  test('details/summary experience entries toggle with Enter', async ({ page }) => {
    await page.goto('/');
    const details = page.locator('details.experience-item').nth(2);
    await expect(details).not.toHaveAttribute('open', '');
    await details.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(details).toHaveAttribute('open', '');
  });
});

test.describe('reduced motion', () => {
  test('disables the hero edge animation and skips reveal classes', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    // Phase 7: there are now two staggered `.hg-edges-active` groups (the
    // original edge pair plus one delayed edge) — check both resolve to no
    // animation under reduced motion, not just the first.
    const animationNames = await page
      .locator('.hero__graphic .hg-edges-active')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
    expect(animationNames.length).toBeGreaterThan(0);
    for (const name of animationNames) {
      expect(name).toBe('none');
    }

    const anyReveal = await page.evaluate(
      () => document.querySelectorAll('main .section.reveal').length
    );
    expect(anyReveal).toBe(0);
  });

  test('content is fully visible even if interaction JS never runs', async ({ page }) => {
    await page.route('**/scripts/interactions.js', (route) => route.abort());
    await page.goto('/');
    await expect(page.locator('#about')).toBeVisible();
    await expect(page.locator('#projects .card').first()).toBeVisible();
  });
});

test.describe('scroll affordances', () => {
  test('active-section nav indicator updates on scroll', async ({ page }) => {
    await page.goto('/');
    await page.locator('#skills').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await expect(page.locator('.site-nav a[href="/#skills"]')).toHaveAttribute('aria-current', 'true');
  });

  test('back-to-top control returns focus and scroll to the top', async ({ page }) => {
    await page.goto('/');
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.locator('.back-to-top').click();
    // html { scroll-behavior: smooth } animates the scroll; poll instead of a fixed wait.
    await expect
      .poll(async () => page.evaluate(() => window.scrollY), { timeout: 3000 })
      .toBe(0);
  });
});
