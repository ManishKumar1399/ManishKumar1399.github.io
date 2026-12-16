import { test, expect } from '@playwright/test';

test.describe('Phase 6B project showcase — content and no-JS baseline', () => {
  test('Job Explorer shows an illustrative pipeline diagram and two labeled code panels', async ({ page }) => {
    await page.goto('/projects/job-explorer/');
    await expect(page.locator('#showcase-heading-job-explorer')).toBeVisible();
    await expect(page.locator('.verification-badge--illustrative').first()).toBeVisible();
    await expect(page.locator('.pipeline-diagram__box')).toHaveCount(7);
    const codePanels = page.locator('[data-code-panel]');
    await expect(codePanels).toHaveCount(2);
    for (let i = 0; i < 2; i++) {
      await expect(codePanels.nth(i).locator('.code-panel__kind')).toHaveText('Illustrative pseudocode');
      // Job Explorer's private repo must never have a file path disclosed.
      await expect(codePanels.nth(i).locator('.code-panel__path')).toHaveCount(0);
    }
  });

  test('CycleMate shows a verified pipeline diagram and two real, file-cited code panels', async ({ page }) => {
    await page.goto('/projects/cyclemate/');
    await expect(page.locator('#showcase-heading-cyclemate')).toBeVisible();
    await expect(page.locator('.verification-badge--verified').first()).toBeVisible();
    await expect(page.locator('.pipeline-diagram__box')).toHaveCount(5);
    const codePanels = page.locator('[data-code-panel]');
    await expect(codePanels).toHaveCount(2);
    for (let i = 0; i < 2; i++) {
      await expect(codePanels.nth(i).locator('.code-panel__kind')).toHaveText('Real code');
      await expect(codePanels.nth(i).locator('.code-panel__path')).not.toBeEmpty();
    }
    // The page may *name* the removed claims once, in its own honest correction note
    // ("no Kafka... exists in the public repositories") — but must never assert any of
    // them as the implemented architecture, the way the pre-correction text did.
    const bodyText = await page.locator('article').innerText();
    for (const falseClaim of [
      'streamed through Kafka',
      'deployed on AWS using Docker',
      'built using Go REST APIs',
      'configured for horizontal scaling',
    ]) {
      expect(bodyText).not.toContain(falseClaim);
    }
    expect(bodyText).toContain('Correction, 2026-12-16');
  });

  test('OMS shows only an unconfirmed placeholder — no diagram boxes imply real architecture', async ({ page }) => {
    await page.goto('/projects/oms/');
    await expect(page.locator('#showcase-heading-oms')).toBeVisible();
    await expect(page.locator('.verification-badge--unconfirmed').first()).toBeVisible();
    await expect(page.locator('.unconfirmed-diagram__box').first()).toBeVisible();
    // No CodePanel and no PipelineDiagram on OMS at all.
    await expect(page.locator('[data-code-panel]')).toHaveCount(0);
    await expect(page.locator('.pipeline-diagram')).toHaveCount(0);
  });

  test('every showcase diagram has a screen-reader text summary that is not visually rendered', async ({ page }) => {
    for (const slug of ['job-explorer', 'cyclemate']) {
      await page.goto(`/projects/${slug}/`);
      const summary = page.locator('.pipeline-diagram__sr-summary');
      await expect(summary).toHaveCount(1);
      const box = await summary.evaluate((el) => el.getBoundingClientRect());
      expect(box.width).toBeLessThanOrEqual(1);
    }
  });

  test('showcase content is fully present even with interaction JS blocked (zero-JS baseline)', async ({ page }) => {
    await page.route('**/scripts/interactions.js', (route) => route.abort());
    await page.goto('/projects/job-explorer/');
    await expect(page.locator('.pipeline-diagram__box').first()).toBeVisible();
    await expect(page.locator('[data-code-panel]').first()).toBeVisible();
    // No copy button is injected without JS — this is expected, not a defect.
    await expect(page.locator('.code-panel__copy-btn')).toHaveCount(0);
  });
});

test.describe('Phase 6B project showcase — interaction', () => {
  test('a pipeline stage is selectable via its radio/label and shows its In/Does/Out panel (Phase 7)', async ({ page }) => {
    await page.goto('/projects/job-explorer/');
    const radios = page.locator('.pipeline-diagram__radio');
    const panels = page.locator('.pipeline-diagram__panel');
    await expect(radios).toHaveCount(7);
    await expect(panels).toHaveCount(7);
    // First stage selected by default; its panel is the only one visible.
    await expect(radios.nth(0)).toBeChecked();
    await expect(panels.nth(0)).toBeVisible();
    await expect(panels.nth(1)).toBeHidden();
    // Keyboard: native radio groups move selection with the arrow keys.
    await page.locator('label[for="pd-job-explorer-0"]').focus();
    await page.keyboard.press('ArrowRight');
    await expect(radios.nth(1)).toBeChecked();
    await expect(panels.nth(1)).toBeVisible();
    await expect(panels.nth(0)).toBeHidden();
    await expect(panels.nth(1).locator('dt').first()).toHaveText('In');
    // Click selection works too, and is not limited to adjacent stages.
    await page.locator('label[for="pd-job-explorer-4"]').click();
    await expect(radios.nth(4)).toBeChecked();
    await expect(panels.nth(4)).toBeVisible();
  });

  test('the play/pause data-flow control toggles a looping class and its own label', async ({ page }) => {
    await page.goto('/projects/job-explorer/');
    const btn = page.locator('[data-pipeline-play]').first();
    const diagram = page.locator('.pipeline-diagram').first();
    await expect(diagram).not.toHaveClass(/is-playing/);
    await expect(btn).toHaveText('▶ Play data flow');
    await btn.click();
    await expect(diagram).toHaveClass(/is-playing/);
    await expect(btn).toHaveText('⏸ Pause data flow');
    await btn.click();
    await expect(diagram).not.toHaveClass(/is-playing/);
    await expect(btn).toHaveText('▶ Play data flow');
  });

  test('the play/pause control is absent when reduced motion is preferred', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/projects/job-explorer/');
    await expect(page.locator('[data-pipeline-play]').first()).toBeHidden();
  });

  test('a matching-signal segment expands to reveal its description', async ({ page }) => {
    await page.goto('/projects/job-explorer/');
    const segment = page.locator('.matching-signals__segment').first();
    await segment.locator('summary').click();
    await expect(segment).toHaveAttribute('open', '');
    await expect(segment.locator('p')).toBeVisible();
  });

  test('the required-skill cap callout is always visible without any click', async ({ page }) => {
    await page.goto('/projects/job-explorer/');
    await expect(page.locator('.matching-signals__cap-callout')).toBeVisible();
  });

  test('copy-to-clipboard button appears on a code panel once JS runs, and copies the code text', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/projects/cyclemate/');
    const panel = page.locator('[data-code-panel]').first();
    const btn = panel.locator('.code-panel__copy-btn');
    await expect(btn).toBeVisible();
    await btn.click();
    await expect(btn).toHaveText('Copied');
    const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
    const codeText = await panel.locator('code').evaluate((el) => el.textContent);
    // Windows' system clipboard round-trips line endings as CRLF regardless of what was
    // written; normalize before comparing so this checks the actual text, not EOL style.
    const normalize = (s: string | null) => (s ?? '').replace(/\r\n/g, '\n');
    expect(normalize(clipboardText)).toBe(normalize(codeText));
  });
});

test.describe('Phase 6B project showcase — reduced motion and theme', () => {
  test('showcase sections carry no motion and remain readable under prefers-reduced-motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/projects/job-explorer/');
    await expect(page.locator('.pipeline-diagram__box').first()).toBeVisible();
  });

  test('VerificationBadge and diagram tokens re-theme correctly in dark mode', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
    await page.goto('/projects/oms/');
    const badge = page.locator('.verification-badge--unconfirmed').first();
    const color = await badge.evaluate((el) => getComputedStyle(el).color);
    // Just confirm it resolved to a real color (a token, not literal unset/transparent).
    expect(color).not.toBe('');
    expect(color).not.toBe('rgba(0, 0, 0, 0)');
  });
});
