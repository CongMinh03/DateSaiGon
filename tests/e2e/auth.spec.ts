import { test, expect } from '@playwright/test';
import { PrismaClient } from '@prisma/client';
import { randomBytes } from 'node:crypto';
const db = new PrismaClient();
test.afterAll(async () => {
  await db.$disconnect();
});
test('traditional registration, login, session and logout', async ({
  page,
  request,
}) => {
  const username = `test_${randomBytes(8).toString('hex')}`;
  const password = 'test password 123!';
  const origin = 'http://localhost:3000';
  try {
    const mismatch = await request.post('/api/auth/register', {
      headers: { Origin: origin },
      data: { username, password, confirmPassword: 'different' },
    });
    expect(mismatch.status()).toBe(400);
    expect(
      (
        await request.post('/api/auth/register', {
          headers: { Origin: 'https://wrong.invalid' },
          data: { username, password, confirmPassword: password },
        })
      ).status(),
    ).toBe(403);
    await page.goto('/register');
    await page.getByLabel('Tên đăng nhập', { exact: true }).fill(username);
    await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
    await page.getByLabel('Xác nhận mật khẩu', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Đăng ký', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('Đăng ký thành công');
    const user = await db.user.findUniqueOrThrow({ where: { username } });
    expect(user.passwordHash).toMatch(/^scrypt-v1\$/);
    expect(user.passwordHash).not.toContain(password);
    expect(user.email).toBeNull();
    expect(user.role).toBe('USER');
    expect(
      (
        await request.post('/api/auth/register', {
          headers: { Origin: origin },
          data: {
            username: username.toUpperCase(),
            password,
            confirmPassword: password,
          },
        })
      ).status(),
    ).toBe(409);
    await page.getByRole('link', { name: 'Đến trang đăng nhập' }).click();
    await page
      .getByLabel('Tên đăng nhập', { exact: true })
      .fill(username.toUpperCase());
    await page.getByLabel('Mật khẩu', { exact: true }).fill('wrong password');
    await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
    await expect(page.locator('form').getByRole('alert')).toContainText('không đúng');
    await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
    await expect(page).toHaveURL(/\/favorites$/);
    await page.reload();
    await expect(page).toHaveURL(/\/favorites$/);
    const cookie = (await page.context().cookies()).find(
      (c) => c.name === 'next-auth.session-token',
    )!;
    expect(cookie.httpOnly).toBe(true);
    expect(cookie.sameSite).toBe('Lax');
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Không có quyền truy cập' })).toBeVisible();
    await page.goto('/login');
    await page.getByRole('button', { name: 'Đăng xuất', exact: true }).click();
    await expect(
      page.getByRole('button', { name: 'Đăng nhập', exact: true }),
    ).toBeVisible();
    expect(await db.session.count({ where: { userId: user.id } })).toBe(0);
    await page.goto('/favorites');
    await expect(page).toHaveURL(/\/login$/);
  } finally {
    await db.user.deleteMany({ where: { username } });
  }
});
