import { test, expect } from '@playwright/test';

test.use({ locale: 'ar-JO' });

for (const [path, label] of [['/', 'الإضاءة الليلية'], ['/en', 'Night lighting']] as const) {
  test(`day/night lighting persists on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    const control = page.getByRole('switch', { name: label });
    const root = page.locator('html');
    const beams = page.locator('.car-beams').first();
    await expect(control).toBeInViewport();
    await expect(root).toHaveAttribute('data-theme', 'light');
    await expect(control).not.toBeChecked();
    if (await beams.count()) await expect(beams).toHaveCSS('opacity', '0');

    await control.press('Space');
    await expect(control).toBeChecked();
    await expect(root).toHaveCSS('color-scheme', 'dark');
    if (await beams.count()) await expect(beams).toHaveCSS('opacity', '1');

    await page.reload();
    await expect(root).toHaveAttribute('data-theme', 'dark');
    await expect(control).toBeChecked();
    await control.click();
    await expect(root).toHaveCSS('color-scheme', 'light');
    if (await beams.count()) await expect(beams).toHaveCSS('opacity', '0');
  });
}
