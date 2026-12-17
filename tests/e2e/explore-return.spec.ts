import { expect, test } from '@playwright/test';

test('returning from a place preserves the page and filters', async ({ page }) => {
  await page.goto('/explore?area=Qu%E1%BA%ADn+1&q=cafe&page=3');
  const active = page.locator('.pagination [aria-current="page"]');
  await expect(active).toHaveText('3');
  const results = page.url();
  const card = page.locator('.place-card').nth(2);
  await card.locator('.art-link').click();
  await page.locator('.breadcrumb-back[href*="page"]').click();
  await expect(page).toHaveURL(results);
  await expect(active).toHaveText('3');
  await card.locator('h3').click();
  await expect(page.locator('.detail-meta')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(results);
  await expect(active).toHaveText('3');
  await page.locator('#explore-search-input').fill('pizza');
  await expect(page).toHaveURL(/q=pizza/);
  expect(new URL(page.url()).searchParams.has('page')).toBe(false);
});
