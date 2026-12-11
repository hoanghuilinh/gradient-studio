import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['', '#gallery', '#palettes', '#saved', '#news'];

for (const theme of ['light', 'dark'] as const) {
  for (const width of [1280, 375]) {
    test(`axe: no violations, ${theme}, ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript((t) => localStorage.setItem('gs-theme', t), theme);
      for (const hash of PAGES) {
        await page.goto(`/${hash}`);
        await page.reload();
        await page.locator('nav').first().waitFor(); // the studio renders in the browser only
        if (hash === '#gallery') await expect(page.locator('.g-card img')).toHaveCount(24, { timeout: 30_000 });
        const { violations } = await new AxeBuilder({ page }).analyze();
        const summary = violations.map((v) => `${hash || '#studio'} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`);
        expect(summary).toEqual([]);
      }
    });
  }
}

for (const theme of ['light', 'dark'] as const) {
  test(`404 page: links home, no axe violations, ${theme}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem('gs-theme', t), theme);
    await page.setViewportSize({ width: 375, height: 800 });
    const res = await page.goto('/this-page-does-not-exist');
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('link', { name: 'Back to the studio' })).toHaveAttribute('href', '/');
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  });
}
