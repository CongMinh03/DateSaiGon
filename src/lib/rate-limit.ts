import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';
const limiter =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Ratelimit({
        redis: Redis.fromEnv(),
        limiter: Ratelimit.slidingWindow(40, '1 m'),
        prefix: 'datequest',
      })
    : null;
const local = new Map<string, { count: number; until: number }>();
export async function allowed(key: string) {
  if (limiter) return (await limiter.limit(key)).success;
  if (process.env.NODE_ENV === 'production') return false;
  const now = Date.now();
  if (local.size > 5000)
    for (const [k, v] of local) if (v.until < now) local.delete(k);
  const record = local.get(key);
  if (!record || record.until < now) {
    local.set(key, { count: 1, until: now + 60000 });
    return true;
  }
  return ++record.count <= 40;
}
