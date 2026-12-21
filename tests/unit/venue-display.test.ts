import { expect, test } from 'vitest';
import { priceLabel, venueSchedule, todayHours } from '@/lib/venue-display';
import { availableCategories, places, collections } from '@/lib/static-data';
import { filterPlaces } from '@/lib/static-catalog';

test('prices distinguish free, missing, lower-bound and room costs', () => {
  expect(priceLabel({ priceMax: null, priceUnit: 'PERSON' })).toContain(
    'chưa cập nhật',
  );
  expect(priceLabel({ priceMin: 0, priceMax: 0, priceUnit: 'PERSON' })).toBe(
    'Miễn phí',
  );
  expect(
    priceLabel({ priceMin: 90000, priceMax: null, priceUnit: 'PERSON' }),
  ).toMatch(/^Từ 90.000/);
  expect(
    priceLabel({ priceMin: 600000, priceMax: 900000, priceUnit: 'NIGHT' }),
  ).toMatch(/600.000.*900.000.*đêm/);
  const free = filterPlaces(places, { budget: 0 });
  expect(free.length).toBeGreaterThan(0);
  expect(free.every((p) => p.priceMax === 0)).toBe(true);
});

test('weekday limits, split shifts, overnight and 24-hour slots survive formatting', () => {
  const t = venueSchedule(
    'Ghé thử. Giờ mở cửa tham khảo: Mo-Fr 07:00-12:00,14:00-21:00; Su off.',
  );
  expect(t.description).toBe('Ghé thử.');
  expect(t.schedule).toBe('T2-T6 07:00-12:00,14:00-21:00 · CN nghỉ');
  expect(todayHours({ 0: { open: 0, close: 1440 } })).toBe('Mở cửa 24 giờ');
  expect(todayHours({ 0: { open: 1200, close: 1620 } })).toBe('20:00 – 03:00');
  expect(
    todayHours(
      { 0: { open: 600, close: 720 }, 1: { open: 0, close: 960 } },
      Date.parse('2026-12-18T03:00:00Z'),
    ),
  ).toBeNull();
});

test('activities and curated collections lead to actual places', () => {
  const slugs = new Set(places.map((p) => p.slug));
  const active = new Set(places.flatMap((p) => p.activitySlugs));
  for (const category of availableCategories)
    expect(category.activities.every((a) => active.has(a.id))).toBe(true);
  for (const c of collections)
    expect(c.placeSlugs.every((s) => slugs.has(s))).toBe(true);
});

test('reference ranges filter by ceiling and never override venue prices', () => {
  const sample = places.find(
    (p) => p.referencePrice && !p.referencePrice.suggested,
  )!;
  expect(priceLabel(sample)).toContain('(Giá tham khảo)');
  expect(sample.priceMin).toBeNull();
  expect(sample.priceMax).toBeNull();
  expect(
    filterPlaces([sample], { budget: sample.referencePrice!.max }),
  ).toEqual([sample]);
  expect(
    filterPlaces([sample], { budget: sample.referencePrice!.max - 1 }),
  ).toEqual([]);
  expect(priceLabel({ ...sample, priceMin: 0, priceMax: 0 })).toBe('Miễn phí');
  expect(priceLabel({ ...sample, priceMin: 10000, priceMax: 20000 })).toMatch(
    /10.000.*20.000.*\(Giá tham khảo\)/,
  );
});

test('planning budgets cover remaining venues and participate in budget filters', () => {
  const missing = places.filter(
    (p) => p.priceMin == null && p.priceMax == null,
  );
  expect(
    missing.every(
      (p) =>
        p.referencePrice &&
        p.referencePrice.max > p.referencePrice.min &&
        p.referencePrice.min >= 0,
    ),
  ).toBe(true);
  const suggested = missing.filter((p) => p.referencePrice?.suggested);
  expect(suggested.length).toBeGreaterThan(0);
  expect(filterPlaces(suggested, { budget: 10000000 })).toHaveLength(
    suggested.length,
  );
  const hotel = suggested.find(
    (p) => p.priceUnit === 'NIGHT' && p.activitySlugs[0].startsWith('an-uong-'),
  )!;
  expect(priceLabel(hotel)).toContain('/ đêm (Giá tham khảo)');
  expect(hotel.referencePrice!.max).toBeGreaterThan(1000000);
});
