import { it, expect, vi, afterEach } from 'vitest';
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});
it('limits repeated requests within a development window', async () => {
  vi.stubEnv('NODE_ENV', 'development');
  vi.stubEnv('UPSTASH_REDIS_REST_URL', '');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '');
  const { allowed } = await import('@/lib/rate-limit');
  for (let i = 0; i < 40; i++) expect(await allowed('test-window')).toBe(true);
  expect(await allowed('test-window')).toBe(false);
});
it('never falls back to instance memory in production', async () => {
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubEnv('UPSTASH_REDIS_REST_URL', '');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '');
  const { allowed, allowedStrict } = await import('@/lib/rate-limit');
  expect(await allowed('production')).toBe(false);
  expect(await allowedStrict('production')).toBe(false);
});
it('strictly limits repeated login attempts', async () => {
  vi.stubEnv('NODE_ENV', 'development');
  vi.stubEnv('UPSTASH_REDIS_REST_URL', '');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '');
  const { allowedStrict } = await import('@/lib/rate-limit');
  for (let i = 0; i < 8; i++) expect(await allowedStrict('login-u1')).toBe(true);
  expect(await allowedStrict('login-u1')).toBe(false);
});
