export type PriceUnit = 'PERSON' | 'COUPLE' | 'VISIT' | 'HOUR' | 'NIGHT';
export function personCost(
  price: number | null,
  unit: PriceUnit,
  duration = 60,
): number | null {
  if (price === null) return null;
  if (unit === 'COUPLE') return Math.ceil(price / 2);
  return price * (unit === 'HOUR' ? Math.ceil(duration / 60) : 1);
}
export function coupleCost(
  price: number | null,
  unit: PriceUnit,
  duration = 60,
): number | null {
  if (price === null) return null;
  return (
    price *
    (unit === 'PERSON' ? 2 : unit === 'HOUR' ? Math.ceil(duration / 60) : 1)
  );
}
export function weightedPick<T>(
  entries: { value: T; weight: number }[],
  rng = Math.random,
): T | null {
  const valid = entries.filter(
    (e) => Number.isFinite(e.weight) && e.weight > 0,
  );
  const total = valid.reduce((sum, e) => sum + e.weight, 0);
  if (!total) return null;
  let cursor = Math.min(Math.max(rng(), 0), 1 - Number.EPSILON) * total;
  for (const entry of valid) {
    cursor -= entry.weight;
    if (cursor < 0) return entry.value;
  }
  return valid[valid.length - 1].value;
}
export function distanceKm(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
) {
  const rad = Math.PI / 180;
  const d =
    Math.sin(((b.latitude - a.latitude) * rad) / 2) ** 2 +
    Math.cos(a.latitude * rad) *
      Math.cos(b.latitude * rad) *
      Math.sin(((b.longitude - a.longitude) * rad) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(d), Math.sqrt(1 - d));
}
export function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}
