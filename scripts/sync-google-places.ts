import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PrismaClient } from '@prisma/client';

/**
 * Syncs store details and photos across all activities in Ho Chi Minh City
 * using Google Places API (New) — places:searchText with a strict FieldMask.
 *
 * Usage:
 *   GOOGLE_PLACES_API_KEY=... pnpm sync:google
 * Optional env vars:
 *   GPLACE_AREAS="Quận 1,Thành phố Thủ Đức,Quận 3"
 *   GPLACE_ACTIVITY="cafe-1"          (sync a single activity slug)
 *   GPLACE_LIMIT_PER_QUERY="10"       (1..20, default 10)
 *   GPLACE_AUTO_VERIFY="1"            (default 0 -> PENDING for admin review)
 */

function loadDotEnv() {
  const envPath = resolve(process.cwd(), '.env');
  if (!existsSync(envPath)) return;
  const lines = readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    if (process.env[key]) continue;
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    process.env[key] = val;
  }
}

loadDotEnv();

const API_KEY = process.env.GOOGLE_PLACES_API_KEY;
if (!API_KEY) {
  console.error(
    'Thiếu GOOGLE_PLACES_API_KEY trong .env. Hãy thêm GOOGLE_PLACES_API_KEY="AIza..." vào file .env rồi chạy lại.',
  );
  process.exit(1);
}

const DEFAULT_AREAS = [
  'Quận 1',
  'Quận 3',
  'Thành phố Thủ Đức',
  'Quận Bình Thạnh',
  'Quận Phú Nhuận',
  'Quận 7',
  'Quận 10',
  'Quận 5',
];

const AREAS = (process.env.GPLACE_AREAS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const TARGET_AREAS = AREAS.length ? AREAS : DEFAULT_AREAS;
const ONLY_ACTIVITY = process.env.GPLACE_ACTIVITY?.trim() || '';
const LIMIT_PER_QUERY = Math.min(
  20,
  Math.max(1, Number(process.env.GPLACE_LIMIT_PER_QUERY || '10') || 10),
);
const AUTO_VERIFY = process.env.GPLACE_AUTO_VERIFY === '1';

const FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.location',
  'places.regularOpeningHours',
  'places.priceLevel',
  'places.websiteUri',
  'places.photos',
  'places.editorialSummary',
  'places.businessStatus',
].join(',');

type GooglePlace = {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  location?: { latitude?: number; longitude?: number };
  regularOpeningHours?: {
    periods?: Array<{
      open?: { day?: number; hour?: number; minute?: number };
      close?: { day?: number; hour?: number; minute?: number };
    }>;
  };
  priceLevel?: string;
  websiteUri?: string;
  photos?: Array<{
    name?: string;
    authorAttributions?: Array<{ displayName?: string }>;
  }>;
  editorialSummary?: { text?: string };
  businessStatus?: string;
};

const db = new PrismaClient();

function toSlug(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90);
}

function fingerprint(name: string, address: string) {
  return createHash('sha256')
    .update(
      `${name.trim().toLowerCase()}:${address.trim().toLowerCase()}`,
    )
    .digest('hex');
}

function mapPriceLevel(
  level?: string,
): { priceMin: number | null; priceMax: number | null } {
  switch (level) {
    case 'PRICE_LEVEL_FREE':
      return { priceMin: 0, priceMax: 0 };
    case 'PRICE_LEVEL_INEXPENSIVE':
      return { priceMin: 30000, priceMax: 80000 };
    case 'PRICE_LEVEL_MODERATE':
      return { priceMin: 80000, priceMax: 200000 };
    case 'PRICE_LEVEL_EXPENSIVE':
      return { priceMin: 200000, priceMax: 450000 };
    case 'PRICE_LEVEL_VERY_EXPENSIVE':
      return { priceMin: 450000, priceMax: 900000 };
    default:
      return { priceMin: null, priceMax: null };
  }
}

function mapOpeningHours(
  hours?: GooglePlace['regularOpeningHours'],
): Record<string, { open: number; close: number }> | null {
  const periods = hours?.periods;
  if (!periods?.length) return null;
  const result: Record<string, { open: number; close: number }> = {};
  for (const p of periods) {
    const day = p.open?.day;
    if (typeof day !== 'number' || day < 0 || day > 6) continue;
    const open = (p.open?.hour ?? 0) * 60 + (p.open?.minute ?? 0);
    const close = p.close
      ? (p.close.hour ?? 23) * 60 + (p.close.minute ?? 59)
      : 1439;
    if (close > open && !result[String(day)]) {
      result[String(day)] = { open, close };
    }
  }
  return Object.keys(result).length ? result : null;
}

function safeHttps(url?: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' ? parsed.toString().slice(0, 1500) : null;
  } catch {
    return null;
  }
}

async function searchPlaces(textQuery: string): Promise<GooglePlace[]> {
  const response = await fetch(
    'https://places.googleapis.com/v1/places:searchText',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': API_KEY!,
        'X-Goog-FieldMask': FIELD_MASK,
      },
      body: JSON.stringify({
        textQuery,
        languageCode: 'vi',
        regionCode: 'VN',
        pageSize: LIMIT_PER_QUERY,
      }),
      signal: AbortSignal.timeout(20000),
    },
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Google Places HTTP ${response.status}: ${detail.slice(0, 200)}`);
  }

  const json = (await response.json()) as { places?: GooglePlace[] };
  return json.places || [];
}

async function main() {
  const activities = await db.activity.findMany({
    where: ONLY_ACTIVITY ? { slug: ONLY_ACTIVITY } : undefined,
    include: { category: { select: { name: true, slug: true } } },
    orderBy: { name: 'asc' },
  });

  if (!activities.length) {
    console.log('Không tìm thấy hoạt động nào trong cơ sở dữ liệu.');
    return;
  }

  let fetched = 0;
  let created = 0;
  let enriched = 0;
  let skipped = 0;

  for (const activity of activities) {
    for (const area of TARGET_AREAS) {
      const query = `${activity.name} ${area} TP. Hồ Chí Minh`;
      let results: GooglePlace[];
      try {
        results = await searchPlaces(query);
      } catch (err) {
        console.error(`[skip] "${query}":`, err instanceof Error ? err.message : err);
        continue;
      }

      console.log(`"${query}" -> ${results.length} kết quả`);

      for (const item of results) {
        if (!item.id || !item.displayName?.text || !item.formattedAddress) {
          skipped++;
          continue;
        }
        if (item.businessStatus && item.businessStatus !== 'OPERATIONAL') {
          skipped++;
          continue;
        }

        fetched++;
        const name = item.displayName.text.trim().slice(0, 150);
        const addr = item.formattedAddress.trim().slice(0, 250);
        const fp = fingerprint(name, addr);
        const photo = item.photos?.[0];
        const photoUrl = photo?.name
          ? `/api/place-photo?name=${encodeURIComponent(photo.name)}`
          : null;
        const attribution = photo?.authorAttributions
          ?.map((a) => a.displayName)
          .filter(Boolean)
          .join(', ');
        const hours = mapOpeningHours(item.regularOpeningHours);
        const { priceMin, priceMax } = mapPriceLevel(item.priceLevel);
        const website = safeHttps(item.websiteUri);

        const existingBySource = await db.placeSource.findFirst({
          where: { sourceType: 'GOOGLE_PLACES', externalId: item.id },
          select: { placeId: true },
        });
        const existingPlace = existingBySource
          ? await db.place.findUnique({ where: { id: existingBySource.placeId } })
          : await db.place.findUnique({ where: { fingerprint: fp } });

        if (existingPlace) {
          const patch: Record<string, unknown> = {};
          if (!existingPlace.imageUrl && photoUrl) patch.imageUrl = photoUrl;
          if (!existingPlace.openingHours && hours) patch.openingHours = hours;
          if (existingPlace.latitude == null && item.location?.latitude != null)
            patch.latitude = item.location.latitude;
          if (existingPlace.longitude == null && item.location?.longitude != null)
            patch.longitude = item.location.longitude;

          await db.placeActivity.upsert({
            where: {
              placeId_activityId: {
                placeId: existingPlace.id,
                activityId: activity.id,
              },
            },
            update: {},
            create: { placeId: existingPlace.id, activityId: activity.id },
          });

          if (Object.keys(patch).length > 0) {
            await db.place.update({ where: { id: existingPlace.id }, data: patch });
            enriched++;
          } else {
            skipped++;
          }
          continue;
        }

        const placeSlug = `${toSlug(name)}-${fp.slice(0, 8)}`;
        const description =
          item.editorialSummary?.text?.trim() ||
          `${name} — gợi ý ${activity.name.toLowerCase()} tại ${area}, TP. Hồ Chí Minh.`;

        await db.place.create({
          data: {
            name,
            slug: placeSlug,
            description,
            address: addr,
            area,
            latitude: item.location?.latitude ?? null,
            longitude: item.location?.longitude ?? null,
            priceMin,
            priceMax,
            priceUnit: 'PERSON',
            durationMinutes: 90,
            ...(hours ? { openingHours: hours } : {}),
            status: 'ACTIVE',
            verificationStatus: AUTO_VERIFY ? 'VERIFIED' : 'PENDING',
            verifiedAt: AUTO_VERIFY ? new Date() : null,
            isIllustrative: false,
            imageUrl: photoUrl,
            fingerprint: fp,
            activities: { create: { activityId: activity.id } },
            sources: {
              create: {
                sourceType: 'GOOGLE_PLACES',
                sourceUrl: `https://www.google.com/maps/place/?q=place_id:${item.id}`,
                externalId: item.id,
                lastCheckedAt: new Date(),
                licenseInformation: attribution
                  ? `Google Places API (New). Ảnh: ${attribution}.`
                  : 'Google Places API (New).',
              },
            },
            ...(website
              ? {
                  links: {
                    create: {
                      platform: 'WEBSITE',
                      url: website,
                      isOfficial: true,
                      verifiedAt: new Date(),
                    },
                  },
                }
              : {}),
          },
        });
        created++;
      }

      // Small delay to stay polite with API quotas.
      await new Promise((r) => setTimeout(r, 200));
    }
  }

  console.log(
    JSON.stringify(
      {
        activities: activities.length,
        areas: TARGET_AREAS.length,
        fetched,
        created,
        enriched,
        skipped,
        verificationStatus: AUTO_VERIFY ? 'VERIFIED' : 'PENDING',
      },
      null,
      2,
    ),
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
