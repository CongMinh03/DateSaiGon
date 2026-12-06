import { db } from '@/lib/prisma';
import { currentUser } from '@/lib/auth';
import { body, guard, handle, ok } from '@/server/http';
import {
  reviewPlace,
  reviewSnapshot,
  reviewSelect,
  bumpReviewRevision,
} from '@/server/reviews';
import { reviewInput } from '@/features/reviews/schema';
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
    return ok({ snapshot, mine });
  });
}
export async function POST(req: Request, ctx: Context) {
  return handle(async () => {
    const user = await guard(req, 'user');
    const { id } = await ctx.params;
    await reviewPlace(id);
    const { consent, ...data } = reviewInput.parse(await body(req, 16384));
    void consent;
    const review = await db.$transaction(async (tx) => {
      const result = await tx.review.create({
        data: { ...data, userId: user!.id, placeId: id },
        select: reviewSelect,
      });
      await bumpReviewRevision(tx, id);
      return result;
    });
    return ok({ review, snapshot: await reviewSnapshot(id) }, 201);
  });
}
