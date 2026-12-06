import { Prisma } from '@prisma/client';
import { db } from '@/lib/prisma';
import { publicPlace } from './catalog';
import { ApiError } from './http';
import type { ReviewSnapshot } from '@/features/reviews/schema';
export const reviewSelect = {
  _count: { select: { likes: true } },
  id: true,
  authorName: true,
  rating: true,
  content: true,
  createdAt: true,
  updatedAt: true,
  version: true,
  published: true,
} satisfies Prisma.ReviewSelect;
export async function reviewPlace(id: string) {
  const place = await db.place.findFirst({
    where: { id, ...publicPlace() },
    select: { id: true, reviewVersion: true },
  });
  if (!place) throw new ApiError(404, 'Địa điểm không còn được công khai');
  return place;
}
export async function reviewSnapshot(placeId: string): Promise<ReviewSnapshot> {
  return db.$transaction(
    async (tx) => {
      const place = await tx.place.findFirst({
        where: { id: placeId, ...publicPlace() },
        select: { reviewVersion: true },
      });
      if (!place) throw new ApiError(404, 'Địa điểm không còn được công khai');
      const where = { placeId, published: true };
      const groups = await tx.review.groupBy({
        by: ['rating'],
        where,
        _count: { _all: true },
      });
      const rows = await tx.review.findMany({
        where,
        select: reviewSelect,
        orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
        take: 20,
      });
      const total = groups.reduce((sum, g) => sum + g._count._all, 0);
      const average = total
        ? groups.reduce((sum, g) => sum + g.rating * g._count._all, 0) / total
        : null;
      return {
        revision: place.reviewVersion,
        total,
        average,
        distribution: [5, 4, 3, 2, 1].map((rating) => ({
          rating,
          count: groups.find((g) => g.rating === rating)?._count._all || 0,
        })),
        items: rows.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
          updatedAt: r.updatedAt.toISOString(),
        })),
      };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
  );
}

export async function bumpReviewRevision(
  tx: Prisma.TransactionClient,
  placeId: string,
) {
  await tx.$executeRaw`UPDATE places SET reviewVersion = reviewVersion + 1 WHERE id = ${placeId}`;
}
