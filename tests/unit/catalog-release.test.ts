import { expect, test } from 'vitest';
import { places, bySlug } from '@/lib/static-data';
import { filterPlaces } from '@/lib/static-catalog';
import { gameOptions, venueKey } from '@/lib/game-options';
import { packCard, unpackCard } from '@/lib/catalog-wire';
import { todayHours } from '@/lib/venue-display';
import { GET } from '@/app/catalog.json/route';
import sitemap from '@/app/sitemap';

test('compact catalog retains every public card and preview field', async () => {
  const full = await GET().json();
  const compact = JSON.parse(JSON.stringify(places.map(packCard)));
  expect(compact.map(unpackCard)).toEqual(
    full.map((p: (typeof places)[number]) => ({
      ...p,
      links: p.links.map(({ url, isOfficial }) => ({ url, isOfficial })),
    })),
  );
  expect(JSON.stringify(compact).length).toBeLessThan(
    JSON.stringify(full).length,
  );
});

test('games and search agree for every venue after merging aliases', () => {
  for (const budget of [0, 200000, 500000, 1000000]) {
    const search = filterPlaces(places, { budget });
    const games = gameOptions(places, '', budget).flatMap((g) => g.venues);
    const unique = (items: typeof search) => new Set(items.map(venueKey));
    expect(unique(search)).toEqual(unique(games));
  }
});
test('sitemap covers every place and leaves private routes out', () => {
  const urls = sitemap().map((e) => e.url);
  expect(new Set(urls).size).toBe(urls.length);
  expect(urls.filter((x) => x.includes('/places/'))).toHaveLength(
    places.length,
  );
  expect(
    urls.every(
      (x) =>
        x.startsWith('https://hendauday.vercel.app/') && !x.includes('/admin'),
    ),
  ).toBe(true);
});
test('weekday and weekend schedules and sports categories', () => {
  const hours = bySlug.get('timezone-parc-mall')!.openingHours;
  expect(todayHours(hours, Date.parse('2026-12-19T03:00Z'))).toBe(
    '09:00 – 22:00',
  );
  expect(todayHours(hours, Date.parse('2026-12-21T03:00Z'))).toBe(
    '10:00 – 22:00',
  );
  expect(
    filterPlaces(places, { activity: 'the-thao-tap-gym' }).some((p) =>
      /^(sân |nhà thi đấu)/i.test(p.name),
    ),
  ).toBe(false);
});
