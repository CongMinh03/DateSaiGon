import { randomBytes } from 'node:crypto';
import { afterEach, expect, test, vi } from 'vitest';
import handler from '../../api/admin.js';

const host = 'preview.example.test';
async function request(
  action = '',
  key?: string,
  cookie = '',
  origin = 'https://' + host,
) {
  const headers = new Headers();
  const res = {
    statusCode: 0,
    setHeader: headers.set.bind(headers),
    end: vi.fn(),
  };
  await handler(
    {
      method: key === undefined ? 'GET' : 'POST',
      url: '/api/admin?action=' + action,
      headers: {
        host,
        cookie,
        origin,
        'content-type': 'application/x-www-form-urlencoded',
      },
      body: { key },
    },
    res,
  );
  return { status: res.statusCode, headers };
}

afterEach(() => vi.unstubAllEnvs());

test('admin requires a valid session and a same-origin login', async () => {
  vi.stubEnv('VERCEL', '1');
  vi.stubEnv('ADMIN_GITHUB_TOKEN', '');
  vi.stubEnv('ADMIN_ACCESS_KEY', '');
  expect((await request('login')).status).toBe(404);
  const key = randomBytes(32).toString('hex');
  vi.stubEnv('ADMIN_ACCESS_KEY', key);
  expect((await request()).status).toBe(404);
  expect((await request('catalog')).status).toBe(404);
  expect((await request('publish', '')).status).toBe(401);
  expect(
    (await request('login', key, '', 'https://other.example.test')).status,
  ).toBe(403);
  expect((await request('login', 'wrong')).status).toBe(401);
  const login = await request('login', key);
  expect(login.status).toBe(303);
  const token = login.headers.get('set-cookie')!;
  expect(token).toMatch(
    /^__Host-hen_admin=.*HttpOnly; SameSite=Strict;.*Secure/,
  );
  const cookie = token.split(';')[0];
  const page = await request('', undefined, cookie);
  expect(page.status).toBe(200);
  expect(page.headers.get('cache-control')).toContain('no-store');
  expect((await request('catalog', undefined, cookie)).status).toBe(200);
  vi.stubEnv('ADMIN_ACCESS_KEY', randomBytes(32).toString('hex'));
  expect((await request('', undefined, cookie)).status).toBe(404);
});
