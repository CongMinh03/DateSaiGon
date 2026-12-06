import { db } from '@/lib/prisma';
import { body, guard, handle, ok, ApiError } from '@/server/http';
import {
  reviewSnapshot,
  reviewSelect,
  reviewPlace,
  bumpReviewRevision,
} from '@/server/reviews';
import { reviewEditInput } from '@/features/reviews/schema';
import { allowedStrict } from '@/lib/rate-limit';
export const dynamic = 'force-dynamic';
type Context = { params: Promise<{ id: string }> };
export async function PATCH(req: Request, ctx: Context) {
  return handle(async () => {
    const user = await guard(req, 'user');
    if (!(await allowedStrict(`review-write:${user!.id}`, 20, 15 * 60 * 1000)))
      throw new ApiError(429, 'Bạn thao tác hơi nhanh. Vui lòng thử lại sau.');
    const { id } = await ctx.params;
    const { version, consent, ...data } = reviewEditInput.parse(
      await body(req, 16384),
    );
    void consent;
    const owned = await db.review.findFirst({
      where: { id, userId: user!.id },
      select: { placeId: true },
    });
    if (!owned) throw new ApiError(404, 'Không tìm thấy đánh giá của bạn');
    await reviewPlace(owned.placeId);
    const review = await db.$transaction(async (tx) => {
      const result = await tx.review.updateMany({
        where: { id, userId: user!.id, version },
        data: { ...data, version: { increment: 1 } },
      });
      if (!result.count)
        throw new ApiError(
          409,
          'Đánh giá đã thay đổi. Hãy tải lại nội dung mới trước khi sửa.',
        );
      await bumpReviewRevision(tx, owned.placeId);
      return tx.review.findUniqueOrThrow({
        where: { id },
        select: reviewSelect,
      });
    });
    return ok({ review, snapshot: await reviewSnapshot(owned.placeId) });
  });
}
export async function DELETE(req: Request, ctx: Context) {
  return handle(async () => {
    const user = await guard(req, 'user');
    if (!(await allowedStrict(`review-write:${user!.id}`, 20, 15 * 60 * 1000)))
      throw new ApiError(429, 'Bạn thao tác hơi nhanh. Vui lòng thử lại sau.');
    const { id } = await ctx.params;
    const owned = await db.review.findFirst({
      where: { id, userId: user!.id },
      select: { placeId: true },
    });
    if (!owned) throw new ApiError(404, 'Không tìm thấy đánh giá của bạn');
    await db.$transaction(async (tx) => {
      await tx.review.deleteMany({ where: { id, userId: user!.id } });
      await bumpReviewRevision(tx, owned.placeId);
    });
    return ok({ deleted: true });
  });
}
