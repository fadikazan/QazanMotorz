import { expect, test } from '@playwright/test';

test.use({ locale: 'ar-JO' });

for (const [width, height] of [[390, 844], [1440, 940]] as const) {
  for (const prefix of ['', '/en']) {
    test(`shared header menu at ${width}px on ${prefix || '/'}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(`${prefix}/compare`);
      const trigger = page.locator('header button[aria-expanded]');
      const menu = page.locator('dialog:modal .site-drawer');
      await expect(page.locator('header nav')).toHaveCount(0);
      await trigger.click();
      await expect(menu).toBeVisible();
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      for (const path of ['/inventory', '/financing', '/sell', '/about']) {
        await expect(menu.locator(`nav a[href="${prefix}${path}"]`)).toBeVisible();
      }
      await expect(menu.locator('nav a[aria-current="page"]')).toHaveAttribute('href', `${prefix}/compare`);
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await trigger.click();
      await menu.locator(`nav a[href="${prefix}/sell"]`).click();
      await expect(page).toHaveURL(new RegExp(`${prefix}/sell$`));
      await expect(menu).toBeHidden();
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });
  }
}
