import { activityBudget } from './activity-budgets';
import catalog from '../../prisma/data/hcm-places.json';
import { hydratePlace, home, type CardData } from './static-catalog';

type CatalogPlace = CardData & {
  sources: {
    sourceType: string;
    sourceUrl: string | null;
    licenseInformation: string;
  }[];
};

const rows: CatalogPlace[] = catalog.places;
// Compute typical ranges once during export. Never use these as venue prices.
const groupKey = (p: CardData) => p.activitySlugs[0] + ':' + p.priceUnit;
const samples = new Map<string, { lows: number[]; highs: number[] }>();
for (const p of rows) {
  if (
    !p.activitySlugs.length ||
    !p.priceMin ||
    !p.priceMax ||
    p.priceMin > p.priceMax
  )
    continue;
  const key = groupKey(p);
  const group = samples.get(key) ?? { lows: [], highs: [] };
  group.lows.push(p.priceMin);
  group.highs.push(p.priceMax);
  samples.set(key, group);
}
const ranges = new Map<string, { min: number; max: number }>();
for (const [key, { lows, highs }] of samples) {
  if (lows.length < 3) continue;
  // Round the two median positions outwards for even sample sizes.
  const min = lows.sort((a, b) => a - b)[Math.floor((lows.length - 1) / 2)];
  const max = highs.sort((a, b) => a - b)[Math.floor(highs.length / 2)];
  ranges.set(key, { min, max });
}
export const places = rows
  .map((p) =>
    hydratePlace({
      ...p,
      referencePrice:
        p.priceMin == null && p.priceMax == null
          ? (ranges.get(groupKey(p)) ?? activityBudget(p))
          : undefined,
    }),
  )
  .sort((a, b) => Number(!!b.imageUrl) - Number(!!a.imageUrl));
export const bySlug = new Map(places.map((p) => [p.slug, p]));
export const collections = catalog.collections;
const supported = new Set(places.flatMap((p) => p.activitySlugs));
export const availableCategories = home.categories
  .map((c) => {
    const activities = c.activities.filter((a) => supported.has(a.slug));
    return { ...c, activities, _count: { activities: activities.length } };
  })
  .filter((c) => c.activities.length);

export function homeData() {
  return {
    ...home,
    categories: availableCategories,
    places: [
      'every-half-coffee-roasters-ngo-van-nam-quan-1',
      'saigon-waterbus-ben-bach-dang-q1',
      'note-the-scent-lab-q1',
      'banh-mi-huynh-hoa-quan-1',
      'thao-cam-vien-sai-gon-q1',
      'bakes-saigon-tran-cao-van-q3',
    ].flatMap((slug) => bySlug.get(slug) ?? []),
  };
}
