import { describe, it, expect } from 'vitest';
import {
  coupleCost,
  personCost,
  weightedPick,
  distanceKm,
  normalize,
} from '@/features/engine';
import { filtersSchema, safeUrl } from '@/lib/validation';
describe('money for one person', () => {
  it('never treats unknown price as free', () =>
    expect(personCost(null, 'PERSON')).toBeNull());
  it('keeps per-person prices and halves couple packages', () => {
    expect(personCost(80000, 'PERSON')).toBe(80000);
    expect(personCost(80000, 'COUPLE')).toBe(40000);
  });
  it('rounds hourly bookings up and preserves zero', () => {
    expect(personCost(100000, 'HOUR', 90)).toBe(200000);
    expect(personCost(0, 'VISIT')).toBe(0);
    expect(personCost(400000, 'NIGHT')).toBe(400000);
  });
});
describe('money for two people', () => {
  it('never treats unknown price as free', () =>
    expect(coupleCost(null, 'PERSON')).toBeNull());
  it('doubles per-person prices but not per-couple prices', () => {
    expect(coupleCost(80000, 'PERSON')).toBe(160000);
    expect(coupleCost(80000, 'COUPLE')).toBe(80000);
  });
  it('rounds hourly bookings up and preserves zero', () => {
    expect(coupleCost(100000, 'HOUR', 90)).toBe(200000);
    expect(coupleCost(0, 'VISIT')).toBe(0);
    expect(coupleCost(400000, 'NIGHT')).toBe(400000);
  });
});
describe('weighted activity selection', () => {
  it('uses weights, not venue counts', () => {
    const a = [
      { value: { id: 'cafe', count: 10000 }, weight: 1 },
      { value: { id: 'pottery', count: 3 }, weight: 1 },
    ];
    expect(weightedPick(a, () => 0.49)?.id).toBe('cafe');
    expect(weightedPick(a, () => 0.5)?.id).toBe('pottery');
  });
  it('handles absent candidates and invalid weights', () => {
    expect(weightedPick([])).toBeNull();
    expect(
      weightedPick([
        { value: 1, weight: NaN },
        { value: 2, weight: 0 },
      ]),
    ).toBeNull();
  });
  it('respects recent-activity penalty and boundaries', () => {
    const a = [
      { value: 'recent', weight: 0.25 },
      { value: 'new', weight: 1 },
    ];
    expect(weightedPick(a, () => 0.19)).toBe('recent');
    expect(weightedPick(a, () => 0.21)).toBe('new');
    expect(weightedPick(a, () => 1)).toBe('new');
  });
});
describe('validation and normalization', () => {
  it('bounds query parameters', () => {
    expect(filtersSchema.safeParse({ page: -1 }).success).toBe(false);
    expect(filtersSchema.safeParse({ budget: -5 }).success).toBe(false);
    expect(filtersSchema.safeParse({ q: 'a'.repeat(101) }).success).toBe(false);
  });
  it('rejects unsafe URLs', () => {
    for (const url of [
      'javascript:alert(1)',
      'http://example.com',
      'https://localhost/',
      'https://127.0.0.1/',
      'https://169.254.169.254/',
      'https://user:pass@example.com',
    ])
      expect(safeUrl.safeParse(url).success).toBe(false);
  });
  it('normalizes Vietnamese duplicates while retaining branches', () => {
    expect(normalize('Cà Phê Đẹp')).toBe(normalize('ca phe dep'));
    expect(normalize('10 Nguyễn Trãi')).not.toBe(normalize('12 Nguyễn Trãi'));
  });
  it('computes symmetric geographic distance', () => {
    const a = { latitude: 10.77, longitude: 106.69 },
      b = { latitude: 10.78, longitude: 106.7 };
    expect(distanceKm(a, a)).toBe(0);
    expect(distanceKm(a, b)).toBeCloseTo(distanceKm(b, a));
    expect(distanceKm(a, b)).toBeGreaterThan(1);
  });
});
