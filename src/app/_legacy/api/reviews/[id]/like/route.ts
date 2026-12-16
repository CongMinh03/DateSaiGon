import { db } from '@/lib/prisma';
import { guard, handle, ok, ApiError } from '@/server/http';
import { reviewPlace, bumpReviewRevision, reviewSnapshot } from '@/server/reviews';
import { allowedStrict } from '@/lib/rate-limit';
type Context = { params: Promise<{ id: string }> };
async function mutate(req: Request, ctx: Context, liked: boolean) {
  return handle(async () => {
    const user = await guard(req, 'user');
    if (!(await allowedStrict(`review-like:${user!.id}`, 60, 15 * 60 * 1000)))
      throw new ApiError(429, 'Bạn thao tác hơi nhanh. Vui lòng thử lại sau.');
    const { id } = await ctx.params;
    const review = await db.review.findFirst({ where: { id, published: true } });
    if (!review) throw new ApiError(404, 'Không tìm thấy đánh giá');
    await reviewPlace(review.placeId);
    await db.$transaction(async tx => {
      if (liked) await tx.reviewLike.upsert({
        where: { userId_reviewId: { userId: user!.id, reviewId: id } },
        create: { userId: user!.id, reviewId: id }, update: {},
      });
      else await tx.reviewLike.deleteMany({ where: { userId: user!.id, reviewId: id } });
      await bumpReviewRevision(tx, review.placeId);
    });
    return ok({ liked, snapshot: await reviewSnapshot(review.placeId) });
  });
}
export const PUT = (req: Request, ctx: Context) => mutate(req, ctx, true);
export const DELETE = (req: Request, ctx: Context) => mutate(req, ctx, false);
