import { test, expect } from '@playwright/test';

test.use({ locale: 'ar-JO' });

for (const [path, label] of [['/', 'الإضاءة النهارية'], ['/en', 'Day lighting']] as const) {
  test(`day/night lighting persists on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    const control = page.getByRole('switch', { name: label });
    const root = page.locator('html');
    const beams = page.locator('.car-beams').first();
    const logo = page.locator('.header-brand img[alt="Qazan Motors"]:visible');
    const header = page.locator('header.site-header');
    const lockup = page.locator('.header-brand .brand-lockup');
    const portrait = page.locator('.header-brand .brand-mark');
    const footerLogo = page.locator('.site-footer img[alt="Qazan Motors"]:visible');
    await expect(control).toBeInViewport();
    await expect(root).toHaveAttribute('data-theme', 'light');
    await expect(logo).toBeInViewport();
    await expect(header).toHaveCSS('background-color', 'rgb(0, 0, 0)');
    await expect(header).toHaveCSS('background-image', 'none');
    await expect(lockup).toHaveCSS('background-color', 'rgb(0, 0, 0)');
    await expect(logo).toHaveAttribute('src', /qazan-logo\.png/);
    await expect(footerLogo).toHaveClass(/brand-logo-day/);
    await expect(portrait).toHaveCSS('background-color', 'rgb(0, 0, 0)');
    await expect(portrait).toHaveCSS('border-radius', '50%');
    await expect(portrait).toBeInViewport({ ratio: 1 });
    await expect(portrait).toHaveCSS('filter', 'none');
    await expect(logo).toHaveCSS('filter', 'none');
    await expect(footerLogo).toHaveCSS('filter', 'none');
    await expect(control).toBeChecked();
    await expect(control.locator('.bulb-rays')).toHaveCSS('opacity', '1');
    if (await beams.count()) await expect(beams).toHaveCSS('opacity', '0');

    await control.press('Space');
    await expect(control).not.toBeChecked();
    await expect(control.locator('.bulb-rays')).toHaveCSS('opacity', '0');
    await expect(root).toHaveCSS('color-scheme', 'dark');
    await expect(header).toHaveCSS('background-color', 'rgb(0, 0, 0)');
    await expect(header).toHaveCSS('background-image', 'none');
    await expect(lockup).toHaveCSS('background-color', 'rgb(0, 0, 0)');
    await expect(logo).toHaveAttribute('src', /qazan-logo\.png/);
    await expect(footerLogo).toHaveClass(/brand-logo-night/);
    await expect(portrait).toBeInViewport({ ratio: 1 });
    await expect(portrait).toHaveCSS('filter', 'none');
    await expect(logo).toHaveCSS('filter', 'none');
    await expect(footerLogo).toHaveCSS('filter', 'none');
    if (await beams.count()) await expect(beams).toHaveCSS('opacity', '1');

    await page.reload();
    await expect(root).toHaveAttribute('data-theme', 'dark');
    await expect(control).not.toBeChecked();
    await expect(control.locator('.bulb-rays')).toHaveCSS('opacity', '0');
    await control.click();
    await expect(control).toBeChecked();
    await expect(root).toHaveCSS('color-scheme', 'light');
    if (await beams.count()) await expect(beams).toHaveCSS('opacity', '0');
  });
}
