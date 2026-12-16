import { Prisma } from '@prisma/client';
import { db, demoMode } from '@/lib/prisma';
import { currentUser } from '@/lib/auth';
import { filtersSchema } from '@/lib/validation';
import { personCost, weightedPick } from '@/features/engine';
import { z } from 'zod';
import { legacyDistricts } from '@/lib/areas';
export type Filters = z.infer<typeof filtersSchema>;
export const publicPlace = (): Prisma.PlaceWhereInput => ({
  status: 'ACTIVE',
  verificationStatus: 'VERIFIED',
  isIllustrative: demoMode,
});
export const placeInclude = {
  activities: { include: { activity: { include: { category: true } } } },
  links: true,
  sources: true,
} satisfies Prisma.PlaceInclude;
export function wherePlaces(f: Filters): Prisma.PlaceWhereInput {
  f = { ...f };
  const budgetPhrase = f.q.match(/(?:dưới|duoi|tối đa|toi da)\s*(\d+)\s*k\b/i);
  if (budgetPhrase) {
    f.budget ??= Number(budgetPhrase[1]) * 1000;
    f.q = f.q.replace(budgetPhrase[0], '').trim();
  }
  const district = f.q.match(/(?:quận|quan|q\.?)\s*(1[0-2]|[1-9])\b/i);
  if (district) {
    f.area ||= `Quận ${district[1]}`;
    f.q = f.q.replace(district[0], '').trim();
  }
  const conditions: Prisma.PlaceWhereInput[] = [];
  if (f.q.split(/\s+/).length > 1) {
    for (const token of f.q.split(/\s+/).filter(Boolean)) {
      const slug = normalizeSearch(token).replace(/ /g, '-');
      conditions.push({ OR: [
        { name: { contains: token } },
        { slug: { contains: slug } },
        { activities: { some: { activity: { OR: [
          { name: { contains: token } }, { slug: { contains: slug } },
          { category: { name: { contains: token } } },
        ] } } } },
      ] });
    }
    f.q = '';
  }
  const searchSlug = f.q.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (f.budget !== undefined)
    conditions.push({
      OR: [
        {
          priceUnit: { in: ['PERSON', 'VISIT', 'NIGHT'] },
          priceMax: { lte: f.budget },
        },
        { priceUnit: 'COUPLE', priceMax: { lte: f.budget * 2 } },
        // Match each duration bucket so hourly costs are rounded up correctly in SQL.
        ...Array.from({ length: 24 }, (_, i) => ({
          priceUnit: 'HOUR' as const,
          durationMinutes: { gt: i * 60, lte: (i + 1) * 60 },
          priceMax: { lte: Math.floor(f.budget! / (i + 1)) },
        })),
      ],
    });
  return {
    ...publicPlace(),
    ...(f.area && { area: f.area }),
    ...(f.q && {
      OR: [
        { name: { contains: f.q } },
        { address: { contains: f.q } },
        ...(searchSlug ? [{ slug: { contains: searchSlug } }] : []),
        {
          activities: {
            some: {
              activity: {
                OR: [
                  { name: { contains: f.q } },
                  ...(searchSlug ? [{ slug: { contains: searchSlug } }] : []),
                ],
              },
            },
          },
        },
      ],
    }),
    ...(f.exclude.length && { id: { notIn: f.exclude } }),
    activities: {
      some: {
        ...(f.activityId && { activityId: f.activityId }),
        activity: {
          ...(f.activity && { slug: f.activity }),
          ...(f.category && { category: { slug: f.category } }),
          ...(f.indoor && { indoor: f.indoor === 'true' }),
        },
      },
    },
    AND: conditions,
  };
}
export async function listPlaces(f: Filters) {
  const where = wherePlaces(f);
  const [items, total] = await db.$transaction([
    db.place.findMany({
      where,
      include: placeInclude,
      orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
      skip: (f.page - 1) * 12,
      take: 12,
    }),
    db.place.count({ where }),
  ]);
  return { items: await withRatings(items), total, page: f.page, pages: Math.ceil(total / 12) };
}

function normalizeSearch(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export async function searchSuggestions(query: string) {
  const needle = normalizeSearch(query);
  if (needle.length < 2) return [];
  const places = await db.place.findMany({
    where: {
      ...publicPlace(),
      OR: [
        { name: { contains: query } },
        { address: { contains: query } },
        { activities: { some: { activity: { name: { contains: query } } } } },
      ],
    },
    include: placeInclude,
    orderBy: { updatedAt: 'desc' },
    take: 100,
  });
  const score = (place: PlaceView) => {
    const name = normalizeSearch(place.name);
    const address = normalizeSearch(place.address);
    const activityNames = place.activities.map((item) =>
      normalizeSearch(item.activity.name),
    );
    const nameExact = name.split(' ').includes(needle);
    const activityExact = activityNames.some((value) =>
      value.split(' ').includes(needle),
    );
    const nameMatch = needle.length < 3 ? nameExact : name.includes(needle);
    const activityMatch =
      needle.length < 3
        ? activityExact
        : activityNames.some((value) => value.includes(needle));
    if (
      !nameMatch &&
      !activityMatch &&
      !(needle.length >= 4 && address.includes(needle))
    )
      return -1;
    return (
      (activityExact ? 1000 : 0) +
      (nameExact ? 800 : 0) +
      (name.startsWith(needle) ? 500 : 0) +
      (name.includes(needle) ? 300 : 0) +
      (address.includes(needle) ? 50 : 0)
    );
  };
  return places
    .map((place) => ({ place, score: score(place) }))
    .filter((entry) => entry.score >= 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(({ place }) => ({
      id: place.id,
      name: place.name,
      slug: place.slug,
      area: place.area,
    }));
}
export async function randomPlaces(f: Filters) {
  const TARGET_PLACES = 6;
  const eligible = await db.activity.findMany({
    where: {
      ...(f.category && { category: { slug: f.category } }),
      ...(f.indoor && { indoor: f.indoor === 'true' }),
      ...(f.activityId && { id: f.activityId }),
      places: { some: { place: wherePlaces(f) } },
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      category: { select: { slug: true } },
      _count: {
        select: {
          places: { where: { place: wherePlaces(f) } },
        },
      },
    },
    take: 500,
  });
  const activity = weightedPick(
    eligible.map((value) => {
      const recency = f.recent.includes(value.id) ? 0.25 : 1;
      const richness = Math.min(4, Math.sqrt(Math.max(1, value._count.places)));
      return { value, weight: recency * richness };
    }),
  );
  if (!activity) return { activity: null, places: [] };

  const pickShuffled = async (
    where: Prisma.PlaceWhereInput,
    limit: number,
  ): Promise<PlaceView[]> => {
    if (limit <= 0) return [];
    const count = await db.place.count({ where });
    if (count === 0) return [];
    const offset = Math.floor(Math.random() * Math.max(1, count - 29));
    const candidates = await db.place.findMany({
      where,
      include: placeInclude,
      orderBy: { id: 'asc' },
      skip: offset,
      take: 30,
    });
    return candidates
      .map((place) => ({ place, score: Math.random() }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((e) => e.place);
  };

  // 1. Primary matches for the exact picked activity
  const primary = await pickShuffled(
    wherePlaces({ ...f, activityId: activity.id }),
    TARGET_PLACES,
  );

  // 2. If fewer than 6 places match this exact sub-activity, top up with other
  // places in the SAME category (still strictly respecting area & budget).
  let combined = primary;
  if (combined.length < TARGET_PLACES && activity.category?.slug) {
    const excludeIds = [
      ...(f.exclude || []),
      ...combined.map((p) => p.id),
    ];
    const extras = await pickShuffled(
      wherePlaces({
        ...f,
        activityId: undefined,
        category: activity.category.slug,
        exclude: excludeIds,
      }),
      TARGET_PLACES - combined.length,
    );
    combined = [...combined, ...extras];
  }

  return {
    activity: {
      id: activity.id,
      name: activity.name,
      description: activity.description,
    },
    places: await withRatings(combined),
  };
}
export async function randomTrio(f: Filters) {
  return randomPool(f, 3);
}
export async function randomDeck(f: Filters) {
  return randomPool(f, 5);
}
async function randomPool(f: Filters, count: number) {
  const eligible = await db.activity.findMany({
    where: {
      ...(f.category && { category: { slug: f.category } }),
      ...(f.indoor && { indoor: f.indoor === 'true' }),
      places: { some: { place: wherePlaces(f) } },
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      category: { select: { name: true, color: true, slug: true } },
      _count: {
        select: {
          places: { where: { place: wherePlaces(f) } },
        },
      },
    },
    take: 500,
  });
  const pool = [...eligible];
  const picked: typeof eligible = [];
  while (pool.length > 0 && picked.length < count) {
    const chosen = weightedPick(
      pool.map((value) => {
        const recency = f.recent.includes(value.id) ? 0.25 : 1;
        const richness = Math.min(
          4,
          Math.sqrt(Math.max(1, value._count.places)),
        );
        return { value, weight: recency * richness };
      }),
    );
    if (!chosen) break;
    picked.push(chosen);
    const idx = pool.findIndex((item) => item.id === chosen.id);
    if (idx >= 0) pool.splice(idx, 1);
  }
  return {
    activities: picked.map(({ _count: _unused, ...rest }) => {
      void _unused;
      return rest;
    }),
  };
}
export async function userFavoriteIds(): Promise<Set<string>> {
  try {
    const user = await currentUser();
    if (!user) return new Set();
    const rows = await db.favorite.findMany({
      where: { userId: user.id },
      select: { placeId: true },
    });
    return new Set(rows.map((r) => r.placeId));
  } catch {
    return new Set();
  }
}
export async function homeData() {
  try {
    const [categories, places] = await Promise.all([
      db.category.findMany({
        include: { _count: { select: { activities: true } } },
        orderBy: { name: 'asc' },
      }),
      db.place.findMany({
        where: publicPlace(),
        include: placeInclude,
        take: 6,
        orderBy: { updatedAt: 'desc' },
      }),
    ]);
    return {
      categories,
      places: await withRatings(places),
      areas: [...legacyDistricts],
      available: true,
      demo: demoMode,
    };
  } catch {
    return {
      categories: [],
      places: [],
      areas: [],
      available: false,
      demo: demoMode,
    };
  }
}
export type PlaceView = Prisma.PlaceGetPayload<{
  include: typeof placeInclude;
}> & { ratingSummary?: { average: number | null; count: number } };
export async function withRatings<T extends { id: string }>(places: T[]) {
  if (!places.length) return [];
  const groups = await db.review.groupBy({
    by: ['placeId'],
    where: { placeId: { in: places.map(p => p.id) }, published: true },
    _avg: { rating: true }, _count: { _all: true },
  });
  const summaries = new Map(groups.map(g => [g.placeId, { average: g._avg.rating, count: g._count._all }]));
  return places.map(p => ({ ...p, ratingSummary: summaries.get(p.id) || { average: null, count: 0 } }));
}
export function estimatedCost(
  place: Pick<PlaceView, 'priceMax' | 'priceUnit' | 'durationMinutes'>,
) {
  return personCost(place.priceMax, place.priceUnit, place.durationMinutes);
}
