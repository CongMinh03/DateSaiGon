import { packCard } from '../../src/lib/catalog-wire';
import { expect, test, type Page } from '@playwright/test';

const local = 'an-uong-an-local';
const snack = 'an-uong-an-vat';
const buffet = 'an-uong-buffet';

async function setup(page: Page, mode: string, groups: string[][]) {
  const json = groups.map((activitySlugs, i) => ({
    name: 'Quán ' + i,
    slug: 'quan-' + i,
    area: 'Quận 1',
    address: 'Địa chỉ ' + i,
    city: 'TP.HCM',
    priceMax: i === 0 ? null : 100000,
    priceUnit: 'PERSON',
    durationMinutes: 60,
    description: 'Quán thử',
    links: [],
    imageUrl: null,
    openingHours: null,
    activitySlugs,
  }));
  await page.route('**/catalog-lite.json', (route) =>
    route.fulfill({ json: json.map(packCard) }),
  );
  await page.goto('/random?mode=' + mode);
}

test('box highlights one pick with alternatives and resets when filters change', async ({
  page,
}) => {
  await setup(page, 'box', [[local], [local], [local]]);
  const names = page.locator('.random-result h3');
  await page.locator('main .button-primary').first().click();
  await expect(names).toHaveCount(3);
  await expect(page.locator('.game-pick strong')).toHaveText(
    (await names.first().textContent())!,
  );
  expect(new Set(await names.allTextContents()).size).toBe(3);
  await expect(page.getByRole('button', { name: 'Đổi địa điểm' })).toHaveCount(
    0,
  );
  await page.locator('.game-filter-toggle').click();
  await page.locator('.filter-form select').first().selectOption('Quận 3');
  await expect(names).toHaveCount(0);
  await page.getByRole('tab', { name: 'Bốc 3 chọn 1' }).click();
  await expect(page).toHaveURL(/mode=trio/);
  await expect(page.getByText(/Chưa tìm thấy hoạt động/)).toBeVisible();
  await expect(page.locator('.game-filter-toggle')).toContainText('Quận 3');
  await page.locator('.game-filter-toggle').click();
  await page.locator('.filter-form select').first().selectOption('Quận 1');
  await expect(names).toHaveCount(3);
  await page.locator('.filter-form select').nth(1).selectOption('200000');
  await expect(names).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'Tùy chọn' })).toHaveCount(0);
  await expect(names.last()).toHaveText('Quán 0');
  await expect(page.locator('.game-price-divider')).toBeVisible();
  await page.locator('.filter-form select').nth(1).selectOption('0');
  await expect(names).toHaveCount(0);
});

test('trio shows the surviving activity even for a multi-activity place', async ({
  page,
}) => {
  await setup(page, 'trio', [[local, snack], [buffet]]);
  for (const label of ['Ăn local', 'Buffet']) {
    await page
      .locator('.trio-card')
      .filter({ hasText: label })
      .getByRole('button')
      .click();
  }
  await expect(page.locator('.random-result h2')).toHaveText('Ăn vặt');
  await expect(page.locator('.place-content .eyebrow')).toHaveText('Ăn vặt');
  await expect(page.locator('.random-result h3')).toHaveText('Quán 0');
  await page.getByRole('tab', { name: 'Vuốt để chốt' }).click();
  await expect(page.locator('.swipe-card')).toBeVisible();
  await page.locator('.swipe-like').click();
  await page.locator('.game-filter-toggle').click();
  await page.locator('.filter-form select').nth(1).selectOption('200000');
  await expect(page.getByText('Thẻ 1 / 3')).toBeVisible();
  await expect(page.locator('.game-filters input[type=checkbox]')).toHaveCount(
    0,
  );
});

test('only shared likes win, including the last card, replay clears votes', async ({
  page,
}) => {
  await setup(page, 'match', [[local], [snack], [buffet]]);
  const cards = page.locator('.swipe-card h3');
  const like = page.locator('.swipe-like');
  const pass = page.getByRole('button', { name: 'Bỏ qua hoạt động này' });
  const handoff = page.locator('.handoff-box button');
  await like.click();
  await pass.click();
  await expect(page.getByText('Thẻ 3 / 3')).toBeVisible();
  await expect(like).toBeEnabled();
  const winner = await cards.innerText();
  await like.click();
  await handoff.click();
  await pass.click();
  await like.click();
  await like.click();
  await expect(page.locator('.match-done h2')).toContainText('Trùng 1 kèo');
  await expect(page.locator('.match-choice')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('.random-result h2')).toHaveText(winner);
  await page.getByRole('button', { name: /Chơi lại/ }).click();
  for (let i = 0; i < 6; i++) {
    if (i === 3) await handoff.click();
    await pass.click();
  }
  await expect(page.getByText(/chưa trùng kèo/)).toBeVisible();
  await expect(page.locator('.random-result,.match-choice')).toHaveCount(0);
  await expect(page.getByText(/Chọn đại 1 kèo/)).toHaveCount(0);
});

test('disjoint votes only suggest a liked activity on explicit request', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await setup(page, 'match', [[local], [snack], [buffet]]);
  const like = page.locator('.swipe-like');
  const pass = page.locator('.swipe-nope');
  const card = page.locator('.swipe-card h3');
  const first = await card.innerText();
  await like.click();
  await pass.click();
  await pass.click();
  await page.locator('.handoff-box button').click();
  await pass.click();
  await expect(card).not.toHaveText(first);
  const second = await card.innerText();
  await like.click();
  await pass.click();
  await expect(page.getByText(/chưa trùng kèo/)).toBeVisible();
  await expect(page.locator('.random-result')).toHaveCount(0);
  const pick = page.getByRole('button', { name: /Chọn đại 1 kèo/ });
  await pick.click();
  const choice = page.locator('.random-result h2');
  await expect(choice).toBeVisible();
  const name = (await choice.innerText()).trim();
  expect([first, second]).toContain(name);
  await pick.click();
  await expect(choice).toHaveText(name === first ? second : first);
});

for (const mode of ['box', 'trio', 'match']) {
  test(
    mode +
      ' expands filtered suggestions without repeats or losing earlier cards',
    async ({ page }) => {
      await setup(
        page,
        mode,
        Array.from({ length: 21 }, () => [local]),
      );
      await page.locator('.game-filter-toggle').click();
      await page.locator('.filter-form select').nth(1).selectOption('200000');
      await expect(page.getByLabel('Gợi ý thêm chỗ chưa rõ giá')).toBeHidden();
      await page.locator('.game-filter-toggle').click();
      if (mode === 'box')
        await page.locator('main .button-primary').first().click();
      if (mode === 'match') {
        await expect(page.locator('.swipe-card .eyebrow')).toContainText(
          '21 địa điểm',
        );
        await page.locator('.swipe-like').click();
        await page.locator('.handoff-box button').click();
        await page.locator('.swipe-like').click();
      }
      const names = page.locator('.random-result h3');
      const more = page.getByRole('button', { name: 'Xem thêm', exact: true });
      const initial = 18;
      await expect(names).toHaveCount(initial);
      const original = await names.allTextContents();
      await more.click();
      await expect(names).toHaveCount(21);
      const all = await names.allTextContents();
      expect(all.slice(0, initial)).toEqual(original);
      expect(new Set(all).size).toBe(21);
      expect(all.at(-1)).toBe('Quán 0');
      await expect(page.locator('.game-price-divider')).toBeVisible();
      await expect(more).toHaveCount(0);
      await page.locator('.random-result .art-link').last().click();
      await page.getByText('Quay lại gợi ý').click();
      await expect(page.getByRole('dialog')).toBeHidden();
      await expect(names).toHaveText(all);
    },
  );
}

test('switching shared activities restores each list and how far it was expanded', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await setup(
    page,
    'match',
    Array.from({ length: 40 }, (_, i) => [i < 20 ? local : snack]),
  );
  for (let player = 0; player < 2; player++) {
    if (player) await page.locator('.handoff-box button').click();
    await page.locator('.swipe-like').click();
    await page.locator('.swipe-like').click();
  }
  const cards = page.locator('.random-result h3');
  await page.getByRole('button', { name: 'Xem thêm', exact: true }).click();
  await expect(cards).toHaveCount(20);
  const original = await cards.allTextContents();
  await expect(page.locator('.match-done select')).toHaveCount(0);
  const choices = page.locator('.match-choice');
  await expect(choices).toHaveCount(2);
  await expect(choices.first()).toHaveAttribute('aria-pressed', 'true');
  await choices.nth(1).click();
  await expect(choices.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(cards).toHaveCount(18);
  await choices.first().click();
  await expect(cards).toHaveText(original);
});

test('cycles between small and large activities and pages without repeats', async ({
  page,
}) => {
  await setup(page, 'box', [
    [snack],
    ...Array.from({ length: 39 }, () => [local]),
  ]);
  await page.locator('main .button-primary').first().click();
  const cards = page.locator('.random-result h3');
  await expect(cards.first()).toBeVisible();
  if ((await cards.first().innerText()) === 'Quán 0') {
    await page.getByRole('button', { name: 'Đổi hoạt động' }).click();
  }
  await expect(cards).toHaveCount(18);
  const first = await cards.allTextContents();
  await page.getByRole('button', { name: 'Đổi địa điểm' }).click();
  await expect(page.locator('.random-result')).toContainText('19–36');
  expect(new Set([...first, ...(await cards.allTextContents())]).size).toBe(36);
  await page.getByRole('button', { name: 'Đổi hoạt động' }).click();
  await expect(cards).toHaveText(['Quán 0']);
});

test('undo keeps the original three cards and reset clears the shared filters', async ({
  page,
}) => {
  await setup(page, 'trio', [[local], [snack], [buffet]]);
  const options = page.locator('.trio-veto-btn');
  await expect(options).toHaveCount(3);
  const original = await options.allTextContents();
  await options.first().click();
  await expect(options).toHaveCount(2);
  await page.getByRole('button', { name: 'Hoàn tác' }).click();
  await expect(options).toHaveText(original);
  await page.locator('.game-filter-toggle').click();
  await page.locator('.filter-form select').first().selectOption('Quận 3');
  await page.getByRole('button', { name: 'Đặt lại' }).click();
  await expect(options).toHaveCount(3);
  await expect(page.locator('.game-filter-toggle')).toHaveText('Bộ lọc');
});

test('a single activity rotates through ten recent picks before repeating', async ({
  page,
}) => {
  await setup(
    page,
    'box',
    Array.from({ length: 11 }, () => [local]),
  );
  await page.locator('main .button-primary').first().click();
  const picks = [];
  for (let i = 0; i < 12; i++) {
    if (i) await page.getByRole('button', { name: 'Bốc lại địa điểm' }).click();
    picks.push(await page.locator('.game-pick strong').innerText());
  }
  expect(new Set(picks.slice(0, 11)).size).toBe(11);
  expect(picks[11]).toBe(picks[0]);
});
