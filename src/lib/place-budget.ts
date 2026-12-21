import { personCost } from '@/features/engine';
import type { PlaceView } from './static-catalog';

export function priceCeiling(p: PlaceView) {
  return (
    p.priceMax ?? (p.priceMin == null ? (p.referencePrice?.max ?? null) : null)
  );
}

export function fitsBudget(
  p: PlaceView,
  budget?: number,
  includeUnknown = true,
) {
  if (budget === undefined) return true;
  if (budget === 0) return p.priceMax === 0;
  const cost = personCost(priceCeiling(p), p.priceUnit, p.durationMinutes);
  if (cost !== null) return cost <= budget;
  const minimum = personCost(
    p.priceMin ?? null,
    p.priceUnit,
    p.durationMinutes,
  );
  return (
    includeUnknown && budget > 0 && (minimum === null || minimum <= budget)
  );
}
