import { expect, test } from '@playwright/test';

test('static home and place catalog load without a database', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Không biết đi đâu?');
  await expect(page.locator('.place-card').first()).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
  expect(errors).toEqual([]);
});
