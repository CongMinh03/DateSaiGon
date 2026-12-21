import { unpackCard } from './catalog-wire';
import taxonomy from '../../prisma/data/activities.json';
import { legacyDistricts } from './areas';
import { fitsBudget } from './place-budget';
import type { PriceUnit } from '@/features/engine';
export const categories = taxonomy
  .filter((c) => !['cafe', 'van-hoa'].includes(c.slug))
  .map(({ activities, ...c }) => ({
    ...c,
    id: c.slug,
    _count: { activities: activities.length },
    activities: [
      ...activities,
      ...(taxonomy.find(
        (x) =>
          x.slug ===
          (
            {
              'ca-phe-tra-sua': 'cafe',
              'van-hoa-nghe-thuat': 'van-hoa',
            } as Record<string, string>
          )[c.slug],
      )?.activities ?? []),
    ].map((a) => ({ ...a, id: a.slug, category: c })),
  }));
export const activities = categories.flatMap((c) => c.activities);
const bySlug = new Map(activities.map((a) => [a.slug, a]));
export const home = {
  areas: [...legacyDistricts],
  categories,
  demo: false,
  available: true,
};
export type CardData = {
  description: string;
  city: string;
  links: { url: string; isOfficial: boolean }[];
  slug: string;
  name: string;
  area: string;
  address: string;
  referencePrice?: { min: number; max: number; suggested?: boolean };
  priceMin?: number | null;
  priceMax: number | null;
  priceUnit: string;
  durationMinutes: number;
  imageUrl: string | null;
  openingHours: unknown;
  activitySlugs: string[];
};
export function hydratePlace<T extends CardData>(p: T) {
  return {
    ...p,
    id: p.slug,
    priceUnit: p.priceUnit as PriceUnit,
    isIllustrative: false,
    activities: p.activitySlugs.flatMap((s) => {
      const activity = bySlug.get(s);
      return activity ? [{ activity }] : [];
    }),
  };
}
export type PlaceView = ReturnType<typeof hydratePlace<CardData>>;
function norm(s: string) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\bca phe\b/g, 'cafe');
}
const searchWords = new WeakMap<PlaceView, string[]>();
export function filterPlaces(
  places: PlaceView[],
  f: {
    q?: string;
    area?: string;
    budget?: number;
    category?: string;
    indoor?: string;
    activity?: string;
  },
) {
  const q = norm(f.q || '').replace(/\bq\s*(\d+)\b/g, 'quan $1');
  const tokens = q.split(' ').filter(Boolean);
  const matches = places.filter((p) => {
    if (f.area && f.area !== p.area) return false;
    if (!fitsBudget(p, f.budget)) return false;
    if (
      !p.activities.some(
        ({ activity: a }) =>
          (!f.category || a.category.slug === f.category) &&
          (!f.activity || a.slug === f.activity) &&
          (!f.indoor || String(a.indoor) === f.indoor),
      )
    )
      return false;
    if (!q) return true;
    let words = searchWords.get(p);
    if (!words) {
      words = norm(
        [
          p.name,
          p.address,
          p.area,
          ...p.activities.map(
            ({ activity: a }) => a.name + ' ' + a.category.name,
          ),
        ].join(' '),
      ).split(' ');
      searchWords.set(p, words);
    }
    const indexed = words;
    return tokens.every((t) =>
      indexed.some((w) => w === t || (t.length >= 3 && w.startsWith(t))),
    );
  });
  const rank = (p: PlaceView) =>
    norm(p.name).startsWith(q) ? 0 : norm(p.name).includes(q) ? 1 : 2;
  return q ? matches.sort((a, b) => rank(a) - rank(b)) : matches;
}
let pending: Promise<PlaceView[]> | undefined;
export function loadPlaces() {
  return (pending ??= fetch('/catalog-lite.json')
    .then(async (r) => {
      if (!r.ok) throw Error('Chưa tải được địa điểm');
      const rows: Parameters<typeof unpackCard>[0][] = await r.json();
      return rows.map((row) => hydratePlace(unpackCard(row)));
    })
    .catch((e) => {
      pending = undefined;
      throw e;
    }));
}
