import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

async function main() {
  const places = await db.place.findMany({
    orderBy: [{ area: 'asc' }, { name: 'asc' }],
    include: {
      activities: {
        select: { activity: { select: { slug: true } } },
      },
      links: {
        select: { platform: true, url: true, isOfficial: true },
      },
      sources: {
        select: {
          sourceType: true,
          sourceUrl: true,
          licenseInformation: true,
        },
      },
    },
  });

  const collections = await db.collection.findMany({
    orderBy: { slug: 'asc' },
    include: {
      places: {
        select: { place: { select: { slug: true } } },
      },
    },
  });

  const payload = {
    generatedAt: new Date().toISOString(),
    city: 'TP. Hồ Chí Minh',
    totalPlaces: places.length,
    places: places.map((p) => ({
      slug: p.slug,
      name: p.name,
      description: p.description,
      address: p.address,
      area: p.area,
      city: p.city,
      latitude: p.latitude,
      longitude: p.longitude,
      priceMin: p.priceMin,
      priceMax: p.priceMax,
      priceUnit: p.priceUnit,
      durationMinutes: p.durationMinutes,
      openingHours: p.openingHours,
      imageUrl: p.imageUrl,
      activitySlugs: p.activities.map((a) => a.activity.slug),
      links: p.links,
      sources: p.sources,
    })),
    collections: collections.map((c) => ({
      slug: c.slug,
      name: c.name,
      description: c.description,
      placeSlugs: c.places.map((cp) => cp.place.slug),
    })),
  };

  const outDir = join(process.cwd(), 'prisma', 'data');
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, 'hcm-places.json');
  writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf-8');
  console.log(
    `Exported ${payload.totalPlaces} HCMC places (with coordinates) and ${payload.collections.length} collections to prisma/data/hcm-places.json`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
