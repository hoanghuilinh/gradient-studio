import { expect, test } from '@playwright/test';
import { STYLES } from '../src/data/styles';

test('every style draws a non-blank picture and opens without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/');

  // All thumbnails are drawn by the same renderer as the canvas.
  await expect(page.locator('.style-card img')).toHaveCount(STYLES.length, { timeout: 30_000 });

  // Each thumbnail must have real variation in colour, not a flat or black frame.
  const flat = await page.evaluate(async () => {
    const out: string[] = [];
    for (const card of document.querySelectorAll<HTMLElement>('.style-card')) {
      const img = card.querySelector('img')!;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = 48; c.height = 32;
      const g = c.getContext('2d')!;
      g.drawImage(img, 0, 0, 48, 32);
      const d = g.getImageData(0, 0, 48, 32).data;
      let min = 255, max = 0;
      for (let i = 0; i < d.length; i += 4) {
        const l = (d[i] + d[i + 1] + d[i + 2]) / 3;
        min = Math.min(min, l); max = Math.max(max, l);
      }
      if (max - min < 12) out.push(card.querySelector('.style-name')!.textContent!);
    }
    return out;
  });
  expect(flat, 'styles that drew a flat picture').toEqual([]);

  // Selecting each style on the main canvas must not throw (shader compile, uniforms).
  for (const s of STYLES) {
    await page.locator('.style-card', { has: page.locator('.style-name', { hasText: new RegExp(`^${s.name}$`) }) }).click();
    await expect(page.locator('.bar-title')).toContainText(s.name);
  }
  expect(errors).toEqual([]);
});

test('PNG export downloads a file', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Export/ }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('menuitem', { name: /Desktop/ }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/-1920x1080\.png$/);
});

test('copy image puts a PNG on the clipboard, by menu and by shortcut', async ({ page, context, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit does not let tests read the clipboard');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const clip = () => page.evaluate(async () => {
    const [item] = await navigator.clipboard.read();
    const bmp = await createImageBitmap(await item.getType('image/png'));
    return [bmp.width, bmp.height];
  });

  await page.getByRole('button', { name: /Export/ }).click();
  await page.getByRole('menuitem', { name: /Wide/ }).click();
  await expect(page.locator('.toast')).toContainText('Image copied');
  expect(await clip()).toEqual([1920, 1080]);

  // Picking a size makes it the one the shortcut copies.
  await page.getByRole('button', { name: /Export/ }).click();
  await page.getByRole('menuitem', { name: /Square/ }).nth(1).click();
  await expect.poll(clip).toEqual([1080, 1080]);
  await page.evaluate(() => navigator.clipboard.writeText('x'));
  await expect(page.locator('.toast')).toHaveCount(0);
  await page.locator('body').press('Control+c');
  await expect(page.locator('.toast')).toContainText('Image copied');
  await expect.poll(clip).toEqual([1080, 1080]);
});

test('share link round-trips the design', async ({ page, context, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit does not let tests read the clipboard');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.locator('.style-card', { hasText: 'Mist' }).click();
  await page.getByRole('button', { name: 'Share' }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toContain('#d=');
  const other = await context.newPage();
  await other.goto(link);
  await expect(other.locator('.bar-title')).toContainText('Mist');
});
