import { expect, test } from '@playwright/test';

test('static home and place catalog load without a database', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Không biết đi đâu?',
  );
  await expect(page.locator('.place-card').first()).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
  expect(errors).toEqual([]);
});

test('home suggestions honor filters and can be dismissed with Escape', async ({
  page,
}) => {
  await page.goto('/');
  const input = page.locator('.quick-filter:visible input[name=q]');
  await page
    .locator('.quick-filter:visible select[name=area]')
    .selectOption('Quận 3');
  await input.fill('cafe');
  const rows = page.locator('.quick-filter-suggestion');
  await expect(rows.first()).toBeVisible();
  expect(
    (await rows.locator('small').allTextContents()).every(
      (x) => x === 'Quận 3',
    ),
  ).toBe(true);
  await input.press('ArrowDown');
  await expect(rows.first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(rows).toHaveCount(0);
  await expect(input).toBeFocused();
});

test('free filter and saved places survive navigation and refresh', async ({
  page,
}) => {
  await page.goto('/explore?budget=0');
  const first = page.locator('.place-card').first();
  await expect(first.locator('.place-bottom')).toContainText('Miễn phí');
  const name = await first.locator('h3').textContent();
  await first.locator('.favorite').click();
  await expect(first.locator('.favorite')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.goto('/favorites');
  await page.reload();
  await expect(first.locator('h3')).toHaveText(name!);
  await first.locator('.favorite').click();
  await expect(page.locator('.empty')).toBeVisible();
});

test('explore controls stay accessible on small screens and reset with their chips', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/explore');
  const toggle = page.locator('.explore-options-toggle');
  const budget = page.locator('#explore-options select[name=budget]');
  await expect(toggle).toBeVisible();
  await expect(budget).toBeHidden();
  await toggle.click();
  await budget.selectOption('0');
  await page.locator('.explore-filter-clean button[type=submit]').click();
  await expect(page.locator('.active-filter-chip')).toContainText('Miễn phí');
  await page.locator('.active-filter-chip').click();
  await expect(page.locator('.active-filter-chip')).toHaveCount(0);
  await toggle.click();
  await expect(budget).toHaveValue('');
});
