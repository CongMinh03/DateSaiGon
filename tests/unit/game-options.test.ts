import { expect, test } from 'vitest';
import { drawActivities, gameOptions } from '@/lib/game-options';
import { places } from '@/lib/static-data';

test('game counts and suggestions use the same unique venues for each activity', () => {
  const options = gameOptions(places, '');
  const mall = options.find((a) => a.id === 'mua-sam-i-mall')!;
  expect(
    mall.venues.filter(
      (p) =>
        p.name.includes('Saigon Centre') && p.address.includes('65 Lê Lợi'),
    ),
  ).toHaveLength(1);
  const gym = options.find((a) => a.id === 'the-thao-tap-gym')!;
  expect(gym.venues.some((p) => p.name.includes('Sân bóng đá'))).toBe(false);
  expect(gym.venues.some((p) => p.name.includes('Fitness'))).toBe(true);
  for (const a of options) {
    expect(a.placeCount).toBe(a.venues.length);
    expect(a.venues.every((p) => p.activitySlugs.includes(a.id))).toBe(true);
  }
});

test('budget suggestions respect free, strict, minimum and per-couple costs', () => {
  const data = [null, 0, 200000, 200001, 450000, 400000, null].map(
    (priceMax, i) => ({
      ...places[0],
      referencePrice: undefined,
      slug: 'sample-' + i,
      priceMin: i === 6 ? 210000 : null,
      priceUnit: (i === 4 || i === 5 ? 'COUPLE' : 'PERSON') as
        'PERSON' | 'COUPLE',
      priceMax,
    }),
  );
  const ids = (budget: number, flexible: boolean) =>
    gameOptions(data, '', budget, flexible)[0].venues.map((p) => p.slug);
  expect(ids(200000, true)).toEqual([
    'sample-0',
    'sample-1',
    'sample-2',
    'sample-5',
  ]);
  expect(ids(200000, false)).toEqual(['sample-1', 'sample-2', 'sample-5']);
  expect(ids(0, true)).toEqual(['sample-1']);
});

test('only estimates fully inside a paid budget qualify, never for free', () => {
  const data = [200000, 200001, 400000, 500000].map((max, i) => ({
    ...places[0],
    slug: 'test-' + i,
    priceMin: null,
    priceMax: null,
    activitySlugs: ['an-uong-an-local'],
    priceUnit: (i === 2 ? 'COUPLE' : i === 3 ? 'NIGHT' : 'PERSON') as
      'COUPLE' | 'NIGHT' | 'PERSON',
    referencePrice: { min: 0, max, suggested: true },
  }));
  const result = gameOptions(data, '', 200000)[0];
  expect(result.venues.map((p) => p.slug)).toEqual(['test-0', 'test-2']);
  expect(result.uncertain).toBe(0);
  expect(gameOptions(data, '', 0)).toHaveLength(0);
  expect(gameOptions(data, '')[0].venues).toHaveLength(4);
});

test('small groups can win and a deck is unique, favoring unseen activities', () => {
  const groups = gameOptions(places, '');
  const small = groups.find((a) => a.placeCount === 1)!;
  const large = groups.find((a) => a.placeCount > 19)!;
  const draw = (r: number) =>
    drawActivities([small, large], 1, [], [], () => r)[0];
  expect(draw(0)).toBe(small);
  expect(draw(0.1)).toBe(large);
  const fresh = drawActivities(
    groups,
    10,
    groups.slice(0, 10).map((g) => g.id),
    [],
    () => 0,
  );
  expect(fresh).toEqual(groups.slice(10, 20));
  expect(drawActivities([small, large], 3, [large.id], [], () => 0.9)).toEqual([
    small,
    large,
  ]);
});
