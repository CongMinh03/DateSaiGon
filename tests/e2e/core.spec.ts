import { test, expect } from '@playwright/test';
test('home, filtering and place detail', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Hôm nay hai đứa mình đi đâu?' }),
  ).toBeVisible();
  await page
    .getByRole('link', { name: 'Khám phá địa điểm', exact: true })
    .click();
  await page.getByLabel('Ngân sách / hai người').selectOption('200000');
  await page.getByRole('button', { name: 'Tìm kiếm', exact: true }).click();
  await expect(page).toHaveURL(/budget=200000/);
  await expect(page.locator('.place-card').first()).toBeVisible();
  await page.locator('.place-content h3').first().click();
  await expect(page.getByText('Thông tin & nguồn dữ liệu')).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Google Maps', exact: true }),
  ).toHaveCount(0);
});
test('random returns one activity and handles exhausted alternatives', async ({
  page,
}) => {
  await page.goto('/random');
  await page
    .getByRole('button', { name: 'Mở hộp tình yêu', exact: true })
    .click();
  await expect(
    page.locator('.random-result .place-card').first(),
  ).toBeVisible();
  const activity = await page.locator('.random-result h2').textContent();
  await page.getByRole('button', { name: 'Đổi địa điểm', exact: true }).click();
  await expect(
    page.getByText('Bạn đã xem hết địa điểm phù hợp', { exact: false }),
  ).toBeVisible();
  await expect(page.locator('.random-result h2')).toHaveText(activity!);
});
test('removed planner and guest access protection', async ({
  page,
  request,
}) => {
  await page.goto('/');
  await expect(
    page.getByRole('link', { name: 'Lên lịch hẹn', exact: true }),
  ).toHaveCount(0);
  expect((await request.get('/planner')).status()).toBe(404);
  expect((await request.get('/api/plans')).status()).toBe(404);
  await page.goto('/admin');
  await expect(page).toHaveURL(/login/);
});
test('API rejects unauthorized and cross-origin writes', async ({
  request,
}) => {
  expect((await request.get('/api/admin/places')).status()).toBe(401);
  expect(
    (
      await request.post('/api/favorites', {
        headers: { Origin: 'http://localhost:3000' },
        data: { placeId: 'none' },
      })
    ).status(),
  ).toBe(401);
  expect(
    (
      await request.post('/api/random/activity', {
        headers: { Origin: 'https://evil.example' },
        data: {},
      })
    ).status(),
  ).toBe(403);
  expect((await request.get('/api/places?page=-1')).status()).toBe(400);
});

test('responsive home has no overflow or application errors', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Hôm nay hai đứa mình đi đâu?' }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test('admin imports and verifies a source-backed candidate', async ({
  page,
  context,
}) => {
  const { PrismaClient } = await import('@prisma/client');
  const { randomUUID } = await import('node:crypto');
  const db = new PrismaClient();
  const id = 'e2e-' + randomUUID();
  let userId = '';
  try {
    const user = await db.user.create({
      data: {
        email: id + '@example.invalid',
        name: 'Disposable E2E admin',
        role: 'ADMIN',
      },
    });
    userId = user.id;
    const token = randomUUID();
    await db.session.create({
      data: {
        userId,
        sessionToken: token,
        expires: new Date(Date.now() + 600000),
      },
    });
    await context.addCookies([
      {
        name: 'next-auth.session-token',
        value: token,
        url: 'http://localhost:3000',
        httpOnly: true,
        sameSite: 'Lax',
      },
    ]);
    const activity = await db.activity.findFirstOrThrow();
    await page.goto('/admin/import');
    await expect(
      page.getByRole('heading', { name: 'Import địa điểm' }),
    ).toBeVisible();
    await page.getByRole('textbox', { name: 'Dữ liệu JSON', exact: true }).fill(
      JSON.stringify([
        {
          name: id,
          slug: id,
          description: 'Disposable integration fixture, not a real venue.',
          address: 'Disposable fixture address',
          area: 'Fixture',
          priceMin: null,
          priceMax: null,
          priceUnit: 'COUPLE',
          durationMinutes: 60,
          activityIds: [activity.id],
          sourceUrl: 'https://example.com',
          licenseInformation: 'Test fixture only',
        },
      ]),
    );
    await page.getByRole('button', { name: 'Kiểm tra & xem trước' }).click();
    await expect(
      page.getByRole('button', { name: 'Xác nhận import' }),
    ).toBeEnabled();
    page.on('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Xác nhận import' }).click();
    await expect(page.locator('.import-result')).toContainText(
      '"committed": true',
    );
    await page.goto('/admin/places');
    const row = page.getByRole('row').filter({ hasText: id });
    await row.getByRole('button', { name: 'Xác minh', exact: true }).click();
    await expect(row).toContainText('VERIFIED');
  } finally {
    await db.place.deleteMany({ where: { slug: id } });
    if (userId) {
      await db.auditLog.deleteMany({ where: { actorId: userId } });
      await db.importJob.deleteMany({ where: { actorId: userId } });
      await db.user.deleteMany({ where: { id: userId } });
    }
    await db.$disconnect();
  }
});
