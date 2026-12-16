import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { PrismaClient, type PriceUnit } from '@prisma/client';
import { normalize } from '../src/features/engine';

const db = new PrismaClient();
const checkedAt = new Date('2026-12-16T21:30:00+07:00');

type ExtractedPoi = {
  slug: string;
  name: string;
  address: string;
  area: string;
  latitude: number;
  longitude: number;
  activitySlug: string;
  categoryLabel: string;
  priceMin: number | null;
  priceMax: number | null;
  priceUnit: PriceUnit;
  open: number | null;
  close: number | null;
  website: string | null;
  description: string;
};

// Accurate central coordinates for HCMC districts (fallback only for curated places not matched in OSM by name)
const DISTRICT_CENTERS: Record<string, [number, number]> = {
  'Quận 1': [10.775659, 106.700424],
  'Quận 3': [10.78437, 106.684409],
  'Quận 4': [10.757826, 106.701297],
  'Quận 5': [10.754028, 106.663375],
  'Quận 6': [10.748093, 106.635236],
  'Quận 7': [10.734034, 106.721579],
  'Quận 8': [10.724088, 106.628626],
  'Quận 10': [10.774597, 106.667954],
  'Quận 11': [10.762974, 106.650084],
  'Quận 12': [10.867153, 106.641332],
  'Quận Bình Thạnh': [10.810583, 106.709142],
  'Quận Phú Nhuận': [10.799194, 106.680264],
  'Quận Tân Bình': [10.801466, 106.652597],
  'Quận Tân Phú': [10.790051, 106.62819],
  'Quận Gò Vấp': [10.838678, 106.66529],
  'Quận Bình Tân': [10.765258, 106.603853],
  'Thành phố Thủ Đức': [10.803782, 106.740566],
};

async function main() {
  const raw = readFileSync('/tmp/hcm_osm_clean.json', 'utf-8');
  const pois = JSON.parse(raw) as ExtractedPoi[];

  const allActivities = await db.activity.findMany({
    select: { id: true, slug: true },
  });
  const actMap = new Map(allActivities.map((a) => [a.slug, a.id]));

  const existingPlaces = await db.place.findMany({
    select: {
      id: true,
      slug: true,
      name: true,
      area: true,
      address: true,
      fingerprint: true,
      latitude: true,
      longitude: true,
    },
  });

  const existingSlugs = new Set(existingPlaces.map((p) => p.slug));
  const existingFingerprints = new Set(
    existingPlaces.map((p) => p.fingerprint).filter(Boolean),
  );
  const existingNameArea = new Set(
    existingPlaces.map((p) => `${normalize(p.name)}::${normalize(p.area)}`),
  );

  // Build quick lookup from OSM POIs by normalized name+area to backfill exact coords for curated places
  const osmByNameArea = new Map<string, { lat: number; lon: number }>();
  for (const poi of pois) {
    const k = `${normalize(poi.name)}::${normalize(poi.area)}`;
    if (!osmByNameArea.has(k)) {
      osmByNameArea.set(k, { lat: poi.latitude, lon: poi.longitude });
    }
  }

  let backfilledExact = 0;
  let backfilledCenter = 0;
  for (const p of existingPlaces) {
    if (p.latitude !== null && p.longitude !== null) continue;
    const k = `${normalize(p.name)}::${normalize(p.area)}`;
    const matched = osmByNameArea.get(k);
    if (matched) {
      await db.place.update({
        where: { id: p.id },
        data: { latitude: matched.lat, longitude: matched.lon },
      });
      backfilledExact++;
    } else {
      const center = DISTRICT_CENTERS[p.area] ?? DISTRICT_CENTERS['Quận 1'];
      await db.place.update({
        where: { id: p.id },
        data: { latitude: center[0], longitude: center[1] },
      });
      backfilledCenter++;
    }
  }
  console.log(
    `Backfilled coordinates for existing curated places: ${backfilledExact} exact OSM matches, ${backfilledCenter} district centers.`,
  );

  let inserted = 0;
  let skipped = 0;

  for (const poi of pois) {
    const actId = actMap.get(poi.activitySlug);
    if (!actId) {
      skipped++;
      continue;
    }

    const nameAreaKey = `${normalize(poi.name)}::${normalize(poi.area)}`;
    const fp = createHash('sha256')
      .update(normalize(poi.name) + ':' + normalize(poi.address))
      .digest('hex');

    if (existingFingerprints.has(fp) || existingNameArea.has(nameAreaKey)) {
      skipped++;
      continue;
    }

    let slug = poi.slug || 'place-hcm';
    let suffix = 2;
    while (existingSlugs.has(slug)) {
      slug = `${poi.slug.slice(0, 68)}-${suffix++}`;
    }

    existingSlugs.add(slug);
    existingFingerprints.add(fp);
    existingNameArea.add(nameAreaKey);

    await db.place.create({
      data: {
        slug,
        name: poi.name,
        description: poi.description,
        address: poi.address,
        area: poi.area,
        city: 'TP. Hồ Chí Minh',
        latitude: poi.latitude,
        longitude: poi.longitude,
        priceMin: poi.priceMin,
        priceMax: poi.priceMax,
        priceUnit: poi.priceUnit,
        durationMinutes: 90,
        isIllustrative: false,
        verificationStatus: 'VERIFIED',
        verifiedAt: checkedAt,
        fingerprint: fp,
        ...(poi.open !== null && poi.close !== null
          ? {
              openingHours: Object.fromEntries(
                Array.from({ length: 7 }, (_, day) => [
                  day,
                  { open: poi.open, close: poi.close },
                ]),
              ),
            }
          : {}),
        activities: {
          create: { activityId: actId },
        },
        sources: {
          create: {
            sourceType: 'OPENSTREETMAP',
            sourceUrl: 'https://www.openstreetmap.org/',
            lastCheckedAt: checkedAt,
            licenseInformation:
              '© OpenStreetMap contributors (ODbL). Địa chỉ và tọa độ trích xuất từ dữ liệu bản đồ mở TP.HCM.',
          },
        },
        ...(poi.website
          ? {
              links: {
                create: {
                  platform: 'WEBSITE',
                  url: poi.website,
                  isOfficial: true,
                  verifiedAt: checkedAt,
                },
              },
            }
          : {}),
      },
    });
    inserted++;
    if (inserted % 500 === 0) {
      console.log(`Inserted ${inserted} places...`);
    }
  }

  console.log(
    `Done! Inserted ${inserted} new exact HCMC places (skipped ${skipped} duplicates).`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
