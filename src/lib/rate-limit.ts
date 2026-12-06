import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';

const hasRedis = Boolean(
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN,
);

const limiter = hasRedis
  ? new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(40, '1 m'),
      prefix: 'datequest',
    })
  : null;

const strictLimiter = hasRedis
  ? new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(8, '15 m'),
      prefix: 'datequest-strict',
    })
  : null;

const local = new Map<string, { count: number; until: number }>();

function checkLocal(key: string, max: number, windowMs: number) {
  const now = Date.now();
  if (local.size > 5000)
    for (const [k, v] of local) if (v.until < now) local.delete(k);
  const record = local.get(key);
  if (!record || record.until < now) {
    local.set(key, { count: 1, until: now + windowMs });
    return true;
  }
  return ++record.count <= max;
}

export async function allowed(key: string) {
  if (limiter) return (await limiter.limit(key)).success;
  if (process.env.NODE_ENV === 'production') return false;
  return checkLocal(key, 40, 60000);
}

export async function allowedStrict(
  key: string,
  max = 8,
  windowMs = 15 * 60 * 1000,
) {
  if (strictLimiter) return (await strictLimiter.limit(key)).success;
  if (process.env.NODE_ENV === 'production') return false;
  return checkLocal(`strict:${key}`, max, windowMs);
}
