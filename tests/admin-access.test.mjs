import assert from 'node:assert/strict';
import test from 'node:test';
import { randomBytes } from 'node:crypto';
import handler from '../api/admin.js';

test('private admin function rejects direct access, invalid keys and forged sessions', async () => {
  const host = 'example.test';
  const key = randomBytes(32).toString('hex');
  const request = async (
    action = '',
    cookie = '',
    body,
    origin = 'https://' + host,
  ) => {
    const headers = {};
    const res = {
      setHeader(k, v) {
        headers[k] = v;
      },
      end() {},
    };
    await handler(
      {
        method: body ? 'POST' : 'GET',
        url: '/api/admin?action=' + action,
        headers: {
          cookie,
          host,
          origin,
          'content-type': 'application/x-www-form-urlencoded',
        },
        body,
      },
      res,
    );
    assert.match(headers['Cache-Control'], /no-store/);
    return { code: res.statusCode, cookie: headers['Set-Cookie'] };
  };
  delete process.env.ADMIN_ACCESS_KEY;
  assert.equal((await request('login')).code, 404);
  process.env.ADMIN_ACCESS_KEY = key;
  delete process.env.ADMIN_GITHUB_TOKEN;
  assert.equal((await request('publish', '', {})).code, 401);
  assert.equal(
    (await request('publish', '', {}, 'https://other.test')).code,
    403,
  );
  for (const action of ['', 'catalog']) {
    assert.equal((await request(action)).code, 404);
    assert.equal(
      (await request(action, '__Host-hen_admin=9999999999.' + 'a'.repeat(64)))
        .code,
      404,
    );
  }
  assert.equal((await request('login', '', { key: 'wrong' })).code, 401);
  assert.equal(
    (await request('login', '', { key }, 'https://other.test')).code,
    403,
  );
  const login = await request('login', '', { key });
  assert.equal(login.code, 303);
  assert.match(login.cookie, /HttpOnly; SameSite=Strict; Max-Age=3600; Secure/);
  const cookie = login.cookie.split(';')[0];
  assert.equal((await request('publish', cookie, {})).code, 503);
  assert.equal((await request('', cookie)).code, 200);
  assert.equal((await request('catalog', cookie)).code, 200);
  assert.match((await request('logout', cookie, {})).cookie, /Max-Age=0/);
  process.env.ADMIN_ACCESS_KEY = randomBytes(32).toString('hex');
  assert.equal((await request('', cookie)).code, 404);
});
