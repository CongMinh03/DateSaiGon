import { bumpReviewRevision } from '@/server/reviews';
import { z } from 'zod';
import { db } from '@/lib/prisma';
import { currentUser } from '@/lib/auth';
import { filtersSchema, placeInput } from '@/lib/validation';
import { handle, guard, ok, body, ApiError } from '@/server/http';
import {
  listPlaces,
  randomPlaces,
  randomTrio,
  randomDeck,
  publicPlace,
  placeInclude,
  searchSuggestions,
} from '@/server/catalog';
import { importInput, importPlaces, fingerprint } from '@/server/import';
export const dynamic = 'force-dynamic';
type Context = { params: Promise<{ path: string[] }> };
async function route(req: Request, ctx: Context) {
  return handle(async () => {
    const { path } = await ctx.params;
    const key = path.join('/');
    const method = req.method;
    if (key === 'health' && method === 'GET') {
      await db.$queryRaw`SELECT 1`;
      return ok({ status: 'ok' });
    }
    if (key === 'auth/me' && method === 'GET') {
      const me = await currentUser();
      if (!me) return ok({ user: null, favoriteIds: [] });
      const favs = await db.favorite.findMany({
        where: { userId: me.id },
        select: { placeId: true },
      });
      return ok({
        user: { name: me.name, username: me.username, role: me.role },
        favoriteIds: favs.map((f) => f.placeId),
      });
    }
    const admin = path[0] === 'admin';
    const privateRoute = ['favorites', 'reports', 'history'].includes(path[0]);
    const user = await guard(
      req,
      admin ? 'admin' : privateRoute ? 'user' : 'public',
    );
    const query = Object.fromEntries(new URL(req.url).searchParams);
    if (key === 'categories' && method === 'GET')
      return ok(
        await db.category.findMany({
          include: { _count: { select: { activities: true } } },
          take: 100,
        }),
      );
    if (key === 'activities' && method === 'GET')
      return ok(
        await db.activity.findMany({ include: { category: true }, take: 500 }),
      );
    if (key === 'trending' && method === 'GET')
      return ok(
        await db.place.findMany({
          where: { ...publicPlace(), favorites: { some: {} } },
          include: placeInclude,
          orderBy: { favorites: { _count: 'desc' } },
          take: 12,
        }),
      );
    if (key === 'places' && method === 'GET') {
      if (query.suggest === '1') return ok(await searchSuggestions(query.q || ''));
      return ok(await listPlaces(filtersSchema.parse(query)));
    }
    if (path[0] === 'places' && path.length === 2 && method === 'GET') {
      const place = await db.place.findFirst({
        where: { ...publicPlace(), OR: [{ id: path[1] }, { slug: path[1] }] },
        include: placeInclude,
      });
      if (!place) throw new ApiError(404, 'Không tìm thấy địa điểm');
      return ok(place);
    }
    if (key === 'collections' && method === 'GET')
      return ok(
        await db.collection.findMany({
          include: {
            places: {
              where: { place: publicPlace() },
              include: { place: { include: placeInclude } },
              take: 12,
            },
          },
          take: 30,
        }),
      );
    if (
      (key === 'random/activity' || key === 'random/places') &&
      method === 'POST'
    )
      return ok(await randomPlaces(filtersSchema.parse(await body(req))));
    if (key === 'random/trio' && method === 'POST')
      return ok(await randomTrio(filtersSchema.parse(await body(req))));
    if (key === 'random/deck' && method === 'POST')
      return ok(await randomDeck(filtersSchema.parse(await body(req))));
    if (key === 'visit' && method === 'POST') {
      const payload = z
        .object({
          visitorId: z.string().min(8).max(64),
          path: z.string().min(1).max(200),
        })
        .parse(await body(req, 1024));
      if (!payload.path.startsWith('/admin')) {
        const viewer = await currentUser().catch(() => null);
        await db.siteVisit.create({
          data: {
            visitorId: payload.visitorId,
            path: payload.path,
            userId: viewer?.id ?? null,
          },
        });
      }
      return ok({ recorded: true });
    }
    if (key === 'favorites' && method === 'GET')
      return ok(
        await db.favorite.findMany({
          where: { userId: user!.id, place: publicPlace() },
          include: { place: { include: placeInclude } },
          take: 100,
          orderBy: { createdAt: 'desc' },
        }),
      );
    if (key === 'favorites' && method === 'POST') {
      const { placeId } = z
        .object({ placeId: z.string().max(100) })
        .parse(await body(req));
      if (
        !(await db.place.findFirst({
          where: { id: placeId, ...publicPlace() },
        }))
      )
        throw new ApiError(404, 'Không tìm thấy địa điểm');
      return ok(
        await db.favorite.upsert({
          where: { userId_placeId: { userId: user!.id, placeId } },
          create: { userId: user!.id, placeId },
          update: {},
        }),
        201,
      );
    }
    if (path[0] === 'favorites' && path.length === 2 && method === 'DELETE') {
      await db.favorite.deleteMany({
        where: { userId: user!.id, placeId: path[1] },
      });
      return ok({ deleted: true });
    }
    if (key === 'reports' && method === 'POST') {
      const data = z
        .object({
          placeId: z.string().max(100),
          reason: z.string().min(10).max(1000),
        })
        .parse(await body(req));
      if (
        !(await db.place.findFirst({
          where: { ...publicPlace(), id: data.placeId },
        }))
      )
        throw new ApiError(404, 'Không tìm thấy địa điểm');
      return ok(
        await db.placeReport.create({ data: { ...data, userId: user!.id } }),
        201,
      );
    }
    if (key === 'admin/places' && method === 'GET')
      return ok(
        await db.place.findMany({
          include: placeInclude,
          take: 50,
          skip: (filtersSchema.parse(query).page - 1) * 50,
          orderBy: { updatedAt: 'desc' },
        }),
      );
    if (key === 'admin/import' && method === 'POST')
      return ok(
        await importPlaces(importInput.parse(await body(req)), user!.id),
      );
    if (key === 'admin/places' && method === 'POST')
      return ok(
        await importPlaces(
          { preview: false, rows: [await body(req)] },
          user!.id,
        ),
        201,
      );
    if (key === 'admin/places/verify-all' && method === 'POST') {
      return ok(
        await db.$transaction(async (tx) => {
          const result = await tx.place.updateMany({
            where: {
              isIllustrative: false,
              verificationStatus: { not: 'VERIFIED' },
              sources: { some: {} },
            },
            data: {
              verificationStatus: 'VERIFIED',
              verifiedAt: new Date(),
            },
          });
          await tx.auditLog.create({
            data: {
              actorId: user!.id,
              action: 'VERIFY_ALL_PLACES',
              entityId: 'bulk',
              metadata: { count: result.count },
            },
          });
          return { verifiedCount: result.count };
        }),
      );
    }
    if (
      path[0] === 'admin' &&
      path[1] === 'places' &&
      path.length === 3 &&
      method === 'PATCH'
    ) {
      const data = z
        .object({
          verificationStatus: z
            .enum(['PENDING', 'VERIFIED', 'NEEDS_UPDATE'])
            .optional(),
          status: z.enum(['ACTIVE', 'CLOSED']).optional(),
        })
        .strict()
        .parse(await body(req));
      const place = await db.place.findUnique({
        where: { id: path[2] },
        include: { sources: true },
      });
      if (!place) throw new ApiError(404, 'Không tìm thấy địa điểm');
      if (
        data.verificationStatus === 'VERIFIED' &&
        (!place.sources.length || place.isIllustrative)
      )
        throw new ApiError(400, 'Cần nguồn dữ liệu thật trước khi xác minh');
      return ok(
        await db.$transaction(async (tx) => {
          const updated = await tx.place.update({
            where: { id: place.id },
            data: {
              ...data,
              ...(data.verificationStatus === 'VERIFIED' && {
                verifiedAt: new Date(),
              }),
            },
          });
          await tx.auditLog.create({
            data: {
              actorId: user!.id,
              action: 'UPDATE_PLACE_STATUS',
              entityId: place.id,
              metadata: {
                before: {
                  status: place.status,
                  verificationStatus: place.verificationStatus,
                },
                after: data,
              },
            },
          });
          return updated;
        }),
      );
    }

    if (
      path[0] === 'admin' &&
      path[1] === 'places' &&
      path.length === 3 &&
      method === 'PUT'
    ) {
      const { activityIds, sourceUrl, imageUrl, licenseInformation, ...data } =
        placeInput.parse(await body(req));
      const place = await db.place.findUnique({ where: { id: path[2] } });
      if (!place) throw new ApiError(404, 'Không tìm thấy địa điểm');
      if (place.isIllustrative)
        throw new ApiError(
          400,
          'Không sửa dữ liệu minh họa thành địa điểm thật',
        );
      return ok(
        await db.$transaction(async (tx) => {
          const updated = await tx.place.update({
            where: { id: place.id },
            data: {
              ...data,
              latitude:
                data.latitude !== undefined ? data.latitude : place.latitude,
              longitude:
                data.longitude !== undefined ? data.longitude : place.longitude,
              imageUrl:
                imageUrl !== undefined ? imageUrl || null : place.imageUrl,
              fingerprint: fingerprint(data.name, data.address),
              activities: {
                deleteMany: {},
                create: [...new Set(activityIds)].map((activityId) => ({
                  activityId,
                })),
              },
              ...(sourceUrl || imageUrl
                ? {
                    sources: {
                      create: {
                        sourceType: 'ADMIN_EDIT',
                        sourceUrl: sourceUrl || imageUrl!,
                        licenseInformation,
                      },
                    },
                  }
                : {}),
            },
          });
          await tx.auditLog.create({
            data: {
              actorId: user!.id,
              action: 'EDIT_PLACE',
              entityId: place.id,
              metadata: {
                previous: {
                  name: place.name,
                  address: place.address,
                  description: place.description,
                  priceMin: place.priceMin,
                  priceMax: place.priceMax,
                },
              },
            },
          });
          return updated;
        }),
      );
    }
    if (
      path[0] === 'admin' &&
      path[1] === 'places' &&
      path.length === 3 &&
      method === 'DELETE'
    ) {
      return ok(
        await db.$transaction(async (tx) => {
          const result = await tx.place.update({
            where: { id: path[2] },
            data: { status: 'CLOSED' },
          });
          await tx.auditLog.create({
            data: {
              actorId: user!.id,
              action: 'ARCHIVE_PLACE',
              entityId: path[2],
            },
          });
          return result;
        }),
      );
    }
    if (
      path[0] === 'admin' &&
      ['categories', 'activities'].includes(path[1]) &&
      ['POST', 'PUT', 'DELETE'].includes(method)
    ) {
      const entity = path[1];
      const id = path[2];
      if (method !== 'POST' && !id) throw new ApiError(400, 'Thiếu ID');
      const raw = method === 'DELETE' ? null : await body(req);
      const common = {
        name: z.string().trim().min(2).max(100),
        slug: z
          .string()
          .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
          .max(100),
      };
      const category =
        entity === 'categories' && raw !== null
          ? z
              .object({
                ...common,
                color: z.enum([
                  'pink',
                  'cream',
                  'lavender',
                  'mint',
                  'blue',
                  'peach',
                ]),
              })
              .parse(raw)
          : null;
      const activity =
        entity === 'activities' && raw !== null
          ? z
              .object({
                ...common,
                categoryId: z.string().max(100),
                description: z.string().min(10).max(3000),
                indoor: z.boolean(),
              })
              .parse(raw)
          : null;
      return ok(
        await db.$transaction(async (tx) => {
          const result =
            entity === 'categories'
              ? method === 'DELETE'
                ? await tx.category.delete({ where: { id } })
                : method === 'POST'
                  ? await tx.category.create({ data: category! })
                  : await tx.category.update({ where: { id }, data: category! })
              : method === 'DELETE'
                ? await tx.activity.delete({ where: { id } })
                : method === 'POST'
                  ? await tx.activity.create({ data: activity! })
                  : await tx.activity.update({
                      where: { id },
                      data: activity!,
                    });
          await tx.auditLog.create({
            data: {
              actorId: user!.id,
              action: method + '_' + entity.toUpperCase(),
              entityId: result.id,
            },
          });
          return result;
        }),
        method === 'POST' ? 201 : 200,
      );
    }
    if (
      path[0] === 'admin' &&
      path[1] === 'reviews' &&
      path.length === 3 &&
      method === 'PATCH'
    ) {
      const data = z
        .object({ published: z.boolean() })
        .strict()
        .parse(await body(req));
      return ok(
        await db.$transaction(async (tx) => {
          const review = await tx.review.update({
            where: { id: path[2] },
            data: { published: data.published, version: { increment: 1 } },
            select: { id: true, placeId: true, published: true },
          });
          await bumpReviewRevision(tx, review.placeId);
          await tx.auditLog.create({
            data: {
              actorId: user!.id,
              action: data.published ? 'RESTORE_REVIEW' : 'HIDE_REVIEW',
              entityId: review.id,
            },
          });
          return review;
        }),
      );
    }
    if (key === 'admin/audit-logs' && method === 'GET')
      return ok(
        await db.auditLog.findMany({
          take: 100,
          orderBy: { createdAt: 'desc' },
        }),
      );
    if (key === 'admin/reports' && method === 'GET')
      return ok(
        await db.placeReport.findMany({
          take: 100,
          orderBy: { createdAt: 'desc' },
        }),
      );
    throw new ApiError(404, 'API không tồn tại');
  });
}
export {
  route as GET,
  route as POST,
  route as PATCH,
  route as DELETE,
  route as PUT,
};
