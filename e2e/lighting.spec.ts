import { test, expect } from '@playwright/test';

test.use({ locale: 'ar-JO' });

for (const [path, label] of [['/', 'أضواء السيارات'], ['/en', 'Car lights']] as const) {
  test(`bulb switches only the car lights on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    const control = page.getByRole('switch', { name: label });
    const root = page.locator('html');
    const beams = page.locator('.car-beams').first();
    const header = page.locator('header.site-header');
    const bar = header.locator('.header-glass');
    const logo = page.locator('.header-brand img[alt="Qazan Motors"]');
    const portrait = page.locator('.header-brand .brand-portrait');
    const staysDark = async () => {
      await expect(root).toHaveAttribute('data-theme', 'dark');
      await expect(root).toHaveCSS('color-scheme', 'dark');
    };

    await staysDark();
    await expect(header).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(bar).toHaveCSS('backdrop-filter', /blur/);
    const box = await bar.boundingBox();
    expect(box!.width).toBeGreaterThan(350);
    for (const item of [control, logo, portrait, header.locator('button[aria-expanded]')]) {
      const inner = await item.boundingBox();
      expect(inner!.x).toBeGreaterThanOrEqual(box!.x);
      expect(inner!.x + inner!.width).toBeLessThanOrEqual(box!.x + box!.width);
    }
    await expect(logo).toHaveCSS('filter', 'none');
    await expect(portrait).toHaveCSS('filter', 'none');

    await expect(control).toBeChecked();
    await expect(control.locator('.bulb-rays')).toHaveCSS('opacity', '1');
    if (await beams.count()) await expect(beams).toHaveCSS('opacity', '1');

    await control.press('Space');
    await expect(control).not.toBeChecked();
    await expect(control.locator('.bulb-rays')).toHaveCSS('opacity', '0');
    await expect(root).toHaveAttribute('data-lights', 'off');
    if (await beams.count()) await expect(beams).toHaveCSS('opacity', '0');
    await staysDark();

    await page.reload();
    await expect(control).not.toBeChecked();
    await expect(root).toHaveAttribute('data-lights', 'off');
    await control.click();
    await expect(control).toBeChecked();
    if (await beams.count()) await expect(beams).toHaveCSS('opacity', '1');
    await staysDark();
  });
}

test('an old light-mode cookie no longer changes the theme', async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: 'qazan-theme', value: 'light', url: baseURL! }]);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
