import { test, expect } from '@playwright/test';
import { PrismaClient } from '@prisma/client';
import { randomUUID } from 'node:crypto';
test('reviews persist and push create/edit/moderate/delete to another browser', async ({
  page,
  context,
  browser,
}) => {
  const db = new PrismaClient();
  const prefix = 'review-e2e-' + randomUUID();
  const users: string[] = [];
  let placeId = '';
  const observerContext = await browser.newContext({
    viewport: page.viewportSize() || undefined,
  });
  const observer = await observerContext.newPage();
  try {
    const writer = await db.user.create({
      data: { email: prefix + '@example.invalid', name: 'Private writer name' },
    });
    users.push(writer.id);
    const moderator = await db.user.create({
      data: { email: prefix + '-moderator@example.invalid', role: 'ADMIN' },
    });
    users.push(moderator.id);
    const token = randomUUID();
    const adminToken = randomUUID();
    await db.session.createMany({
      data: [
        {
          userId: writer.id,
          sessionToken: token,
          expires: new Date(Date.now() + 600000),
        },
        {
          userId: moderator.id,
          sessionToken: adminToken,
          expires: new Date(Date.now() + 600000),
        },
      ],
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
    const place = await db.place.create({
      data: {
        name: 'Địa điểm thử nghiệm realtime',
        slug: prefix,
        description: 'Disposable E2E fixture; never a real venue.',
        address: 'Địa chỉ kiểm thử',
        area: 'Khu vực kiểm thử',
        fingerprint: prefix,
        isIllustrative: true,
        verificationStatus: 'VERIFIED',
        activities: { create: { activityId: activity.id } },
      },
    });
    placeId = place.id;
    await Promise.all([
      page.goto('/places/' + prefix),
      observer.goto('/places/' + prefix),
    ]);
    await expect(
      observer.getByText('Đang cập nhật trực tiếp', { exact: true }),
    ).toBeVisible();
    await page
      .getByRole('button', { name: 'Viết đánh giá', exact: true })
      .click();
    await page.getByRole('radio', { name: '5 sao', exact: true }).check();
    await page
      .getByLabel('Tên hiển thị công khai', { exact: true })
      .fill('Bạn An');
    await page
      .getByLabel('Cảm nhận của bạn', { exact: true })
      .fill('Một buổi hẹn rất dễ chịu, tụi mình rất thích không gian này.');
    await page.getByRole('checkbox').check();
    await page
      .getByRole('button', { name: 'Đăng đánh giá', exact: true })
      .click();
    await expect(
      observer
        .locator('.review-card')
        .getByText(
          'Một buổi hẹn rất dễ chịu, tụi mình rất thích không gian này.',
          { exact: true },
        ),
    ).toBeVisible({ timeout: 10000 });
    await expect(observer.getByTestId('review-average')).toHaveText('5.0');
    await expect(observer.getByTestId('review-total')).toHaveText('1 đánh giá');
    const review = await db.review.findUniqueOrThrow({
      where: { userId_placeId: { userId: writer.id, placeId } },
    });
    const publicResponse = await observer.request.get(
      `/api/places/${placeId}/reviews`,
    );
    const raw = await publicResponse.text();
    expect(raw).not.toContain(writer.email!);
    expect(raw).not.toContain(writer.id);
    expect(raw).not.toContain('Private writer name');
    const headers = {
      Origin: 'http://localhost:3000',
      Cookie: `next-auth.session-token=${adminToken}`,
    };
    expect(
      (
        await observer.request.delete('/api/reviews/' + review.id, { headers })
      ).status(),
    ).toBe(404);
    expect(
      (
        await page.request.post(`/api/places/${placeId}/reviews`, {
          headers: { Origin: 'http://localhost:3000' },
          data: {
            authorName: 'An',
            rating: 5,
            content: 'Không được tạo trùng đánh giá.',
            consent: true,
          },
        })
      ).status(),
    ).toBe(409);
    await page
      .getByRole('button', { name: 'Sửa đánh giá của bạn', exact: true })
      .click();
    await page.getByRole('radio', { name: '4 sao', exact: true }).check();
    await page
      .getByLabel('Cảm nhận của bạn', { exact: true })
      .fill('Mình cập nhật: không gian đẹp, dịch vụ khá tốt.');
    await page.getByRole('checkbox').check();
    await page
      .getByRole('button', { name: 'Lưu thay đổi', exact: true })
      .click();
    await expect(
      observer
        .locator('.review-card')
        .getByText('Mình cập nhật: không gian đẹp, dịch vụ khá tốt.', {
          exact: true,
        }),
    ).toBeVisible({ timeout: 10000 });
    await expect(observer.getByTestId('review-average')).toHaveText('4.0');
    expect(
      (
        await page.request.patch('/api/reviews/' + review.id, {
          headers: { Origin: 'http://localhost:3000' },
          data: {
            authorName: 'An',
            rating: 3,
            content: 'Một chỉnh sửa dùng phiên bản cũ.',
            consent: true,
            version: 1,
          },
        })
      ).status(),
    ).toBe(409);
    expect(
      (
        await observer.request.patch('/api/admin/reviews/' + review.id, {
          headers,
          data: { published: false },
        })
      ).status(),
    ).toBe(200);
    await expect(observer.getByTestId('review-total')).toHaveText(
      '0 đánh giá',
      { timeout: 10000 },
    );
    await expect(observer.locator('.review-card')).toHaveCount(0);
    expect(
      (
        await observer.request.patch('/api/admin/reviews/' + review.id, {
          headers,
          data: { published: true },
        })
      ).status(),
    ).toBe(200);
    await expect(observer.getByTestId('review-total')).toHaveText(
      '1 đánh giá',
      { timeout: 10000 },
    );
    await observer.reload();
    await expect(observer.getByTestId('review-average')).toHaveText('4.0');
    page.on('dialog', (dialog) => dialog.accept());
    await page
      .getByRole('button', { name: 'Xóa đánh giá của tôi', exact: true })
      .click();
    await expect(observer.getByTestId('review-total')).toHaveText(
      '0 đánh giá',
      { timeout: 10000 },
    );
    expect(await db.review.count({ where: { placeId } })).toBe(0);
    expect(
      (
        await db.place.findUniqueOrThrow({ where: { id: placeId } })
      ).updatedAt.getTime(),
    ).toBe(place.updatedAt.getTime());
  } finally {
    await observerContext.close();
    await page.goto('/');
    if (placeId) await db.place.deleteMany({ where: { id: placeId } });
    await db.auditLog.deleteMany({ where: { actorId: { in: users } } });
    await db.user.deleteMany({ where: { id: { in: users } } });
    await db.$disconnect();
  }
});
