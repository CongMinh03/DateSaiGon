import { db } from '@/lib/prisma';
import { currentUser } from '@/lib/auth';
import { body, guard, handle, ok, ApiError } from '@/server/http';
import {
  reviewPlace,
  reviewSnapshot,
  reviewSelect,
  bumpReviewRevision,
} from '@/server/reviews';
import { reviewInput } from '@/features/reviews/schema';
import { allowedStrict } from '@/lib/rate-limit';
export const dynamic = 'force-dynamic';
type Context = { params: Promise<{ id: string }> };
export async function GET(req: Request, ctx: Context) {
  return handle(async () => {
    await guard(req);
    const { id } = await ctx.params;
    await reviewPlace(id);
    const user = await currentUser();
    const [snapshot, mine] = await Promise.all([
      reviewSnapshot(id),
      user
        ? db.review.findUnique({
            where: { userId_placeId: { userId: user.id, placeId: id } },
            select: reviewSelect,
          })
        : null,
    ]);
    const liked = user ? await db.reviewLike.findMany({
      where: { userId: user.id, review: { placeId: id, published: true } },
      select: { reviewId: true },
    }) : [];
    return ok({ snapshot, mine, likedIds: liked.map(l => l.reviewId) });
  });
}
export async function POST(req: Request, ctx: Context) {
  return handle(async () => {
    const user = await guard(req, 'user');
    if (!(await allowedStrict(`review-write:${user!.id}`, 20, 15 * 60 * 1000)))
      throw new ApiError(429, 'Bạn thao tác hơi nhanh. Vui lòng thử lại sau.');
    const { id } = await ctx.params;
    await reviewPlace(id);
    const { consent, ...data } = reviewInput.parse(await body(req, 16384));
    void consent;
    const review = await db.$transaction(async (tx) => {
      const result = await tx.review.create({
        data: { ...data, authorName: (user!.name || user!.username || 'Thành viên').slice(0,40), userId: user!.id, placeId: id },
        select: reviewSelect,
      });
      await bumpReviewRevision(tx, id);
      return result;
    });
    return ok({ review, snapshot: await reviewSnapshot(id) }, 201);
  });
}
