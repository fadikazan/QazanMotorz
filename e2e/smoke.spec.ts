import { test, expect } from '@playwright/test';

test('home page loads', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Qazan Motors')).toBeVisible();
});

test('inventory page loads', async ({ page }) => {
  await page.goto('/inventory');
  await expect(page.locator('h1')).toBeVisible();
});

test('financing calculator page loads', async ({ page }) => {
  await page.goto('/financing');
  await expect(page.locator('h1')).toBeVisible();
});
