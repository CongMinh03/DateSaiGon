import { Prisma } from '@prisma/client';
import { db, demoMode } from '@/lib/prisma';
import { filtersSchema } from '@/lib/validation';
import { coupleCost, weightedPick } from '@/features/engine';
import { z } from 'zod';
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
  const conditions: Prisma.PlaceWhereInput[] = [];
  if (f.budget !== undefined)
    conditions.push({
      OR: [
        { priceUnit: 'PERSON', priceMax: { lte: Math.floor(f.budget / 2) } },
        {
          priceUnit: { in: ['COUPLE', 'VISIT', 'NIGHT'] },
          priceMax: { lte: f.budget },
        },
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
      OR: [{ name: { contains: f.q } }, { address: { contains: f.q } }],
    }),
    ...(f.exclude.length && { id: { notIn: f.exclude } }),
    activities: {
      some: {
        ...(f.activityId && { activityId: f.activityId }),
        activity: {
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
  return { items, total, page: f.page, pages: Math.ceil(total / 12) };
}
export async function randomPlaces(f: Filters) {
  const eligible = await db.activity.findMany({
    where: {
      ...(f.category && { category: { slug: f.category } }),
      ...(f.indoor && { indoor: f.indoor === 'true' }),
      ...(f.activityId && { id: f.activityId }),
      places: { some: { place: wherePlaces(f) } },
    },
    select: { id: true, name: true, slug: true, description: true },
    take: 500,
  });
  const activity = weightedPick(
    eligible.map((value) => ({
      value,
      weight: f.recent.includes(value.id) ? 0.25 : 1,
    })),
  );
  if (!activity) return { activity: null, places: [] };
  const where = wherePlaces({ ...f, activityId: activity.id });
  const count = await db.place.count({ where });
  const offset = Math.floor(Math.random() * Math.max(1, count - 29));
  const candidates = await db.place.findMany({
    where,
    include: placeInclude,
    orderBy: { id: 'asc' },
    skip: offset,
    take: 30,
  });
  const places = candidates
    .map((place) => ({ place, score: Math.random() }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((e) => e.place);
  return { activity, places };
}
export async function homeData() {
  try {
    const [categories, places, areas] = await Promise.all([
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
      db.place.findMany({
        where: publicPlace(),
        select: { area: true },
        distinct: ['area'],
        take: 100,
      }),
    ]);
    return {
      categories,
      places,
      areas: areas.map((v) => v.area),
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
}>;
export function estimatedCost(
  place: Pick<PlaceView, 'priceMax' | 'priceUnit' | 'durationMinutes'>,
) {
  return coupleCost(place.priceMax, place.priceUnit, place.durationMinutes);
}
