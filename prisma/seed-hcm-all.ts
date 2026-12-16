import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { Prisma, PrismaClient, type PriceUnit } from '@prisma/client';
import { normalize } from '../src/features/engine';

const db = new PrismaClient();

type SeedPlace = {
  slug: string;
  name: string;
  description: string;
  address: string;
  area: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
  priceMin: number | null;
  priceMax: number | null;
  priceUnit: PriceUnit;
  durationMinutes: number;
  openingHours: Prisma.InputJsonValue | null;
  imageUrl: string | null;
  activitySlugs: string[];
  links: {
    platform: Prisma.PlaceLinkCreateWithoutPlaceInput['platform'];
    url: string;
    isOfficial: boolean;
  }[];
  sources: {
    sourceType: Prisma.PlaceSourceCreateWithoutPlaceInput['sourceType'];
    sourceUrl: string;
    licenseInformation: string | null;
  }[];
};

type SeedBundle = {
  generatedAt: string;
  city: string;
  totalPlaces: number;
  places: SeedPlace[];
  collections: {
    slug: string;
    name: string;
    description: string;
    placeSlugs: string[];
  }[];
};

async function main() {
  const bundlePath = join(process.cwd(), 'prisma', 'data', 'hcm-places.json');
  const bundle = JSON.parse(readFileSync(bundlePath, 'utf-8')) as SeedBundle;
  const checkedAt = new Date(bundle.generatedAt);

  const allActivities = await db.activity.findMany({
    select: { id: true, slug: true },
  });
  const actMap = new Map(allActivities.map((a) => [a.slug, a.id]));

  const existingSlugs = new Set(
    (await db.place.findMany({ select: { slug: true } })).map((p) => p.slug),
  );

  let created = 0;
  let updatedCoords = 0;

  for (const item of bundle.places) {
    const actIds = item.activitySlugs
      .map((s) => actMap.get(s))
      .filter((id): id is string => Boolean(id));
    if (actIds.length === 0) continue;

    if (existingSlugs.has(item.slug)) {
      if (item.latitude !== null && item.longitude !== null) {
        await db.place.update({
          where: { slug: item.slug },
          data: {
            latitude: item.latitude,
            longitude: item.longitude,
            area: item.area,
            ...(item.imageUrl ? { imageUrl: item.imageUrl } : {}),
          },
        });
        updatedCoords++;
      }
      continue;
    }

    const fp = createHash('sha256')
      .update(normalize(item.name) + ':' + normalize(item.address))
      .digest('hex');

    await db.place.create({
      data: {
        slug: item.slug,
        name: item.name,
        description: item.description,
        address: item.address,
        area: item.area,
        city: item.city || 'TP. Hồ Chí Minh',
        latitude: item.latitude,
        longitude: item.longitude,
        priceMin: item.priceMin,
        priceMax: item.priceMax,
        priceUnit: item.priceUnit,
        durationMinutes: item.durationMinutes || 90,
        ...(item.openingHours !== null
          ? { openingHours: item.openingHours }
          : {}),
        imageUrl: item.imageUrl,
        isIllustrative: false,
        verificationStatus: 'VERIFIED',
        verifiedAt: checkedAt,
        fingerprint: fp,
        activities: {
          create: actIds.map((activityId) => ({ activityId })),
        },
        ...(item.links.length > 0
          ? {
              links: {
                create: item.links.map((l) => ({
                  platform: l.platform,
                  url: l.url,
                  isOfficial: l.isOfficial,
                  verifiedAt: checkedAt,
                })),
              },
            }
          : {}),
        ...(item.sources.length > 0
          ? {
              sources: {
                create: item.sources.map((s) => ({
                  sourceType: s.sourceType,
                  sourceUrl: s.sourceUrl,
                  lastCheckedAt: checkedAt,
                  licenseInformation: s.licenseInformation,
                })),
              },
            }
          : {}),
      },
    });
    existingSlugs.add(item.slug);
    created++;
  }

  for (const col of bundle.collections) {
    const c = await db.collection.upsert({
      where: { slug: col.slug },
      update: { name: col.name, description: col.description },
      create: {
        slug: col.slug,
        name: col.name,
        description: col.description,
      },
    });
    const matched = await db.place.findMany({
      where: { slug: { in: col.placeSlugs } },
      select: { id: true },
    });
    for (const p of matched) {
      await db.collectionPlace.upsert({
        where: { collectionId_placeId: { collectionId: c.id, placeId: p.id } },
        update: {},
        create: { collectionId: c.id, placeId: p.id },
      });
    }
  }

  console.log(
    `Unified HCMC seed complete: created=${created}, synced=${updatedCoords}, totalInBundle=${bundle.totalPlaces}.`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
