import { expect, test } from '@playwright/test';

for (const mode of ['box', 'trio', 'match']) {
  test(`${mode} keeps the suggestions when closing a place`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/random?mode=' + mode);
    if (mode === 'box') await page.locator('main .button-primary').first().click();
    if (mode === 'trio') {
      for (let i = 0; i < 2; i++) await page.locator('.trio-veto-btn').first().click();
    }
    if (mode === 'match') {
      for (let player = 0; player < 2; player++) {
        if (player) await page.locator('.handoff-box button').click();
        for (let i = 0; i < 10; i++) await page.locator('.swipe-like').click();
      }
    }
    const names = page.locator('.random-result .place-card h3');
    await expect(names.first()).toBeVisible();
    const before = await names.allTextContents();
    const dialog = page.getByRole('dialog');
    await page.locator('.random-result .art-link').first().click();
    await expect(dialog.locator('h1')).toHaveText(before[0]);
    await dialog.getByText('Quay lại gợi ý').click();
    await expect(dialog).toBeHidden();
    await expect(names).toHaveText(before);
    await names.first().click();
    await expect(dialog).toBeVisible();
    await page.goBack();
    await expect(dialog).toBeHidden();
    await expect(names).toHaveText(before);
  });
}
