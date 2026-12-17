import { expect, test } from 'vitest';
import { gameOptions } from '@/lib/game-options';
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
