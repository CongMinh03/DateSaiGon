import { createHash } from 'node:crypto';
import { PrismaClient } from '@prisma/client';

/**
 * Imports named leisure/food/culture places from OpenStreetMap into the review
 * queue. It never marks a place verified and never deletes local edits.
 * OSM data is ODbL: keep the attribution recorded in every source row.
 */
const db = new PrismaClient();
const OVERPASS_SERVERS = [
  process.env.OVERPASS_URL,
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.nchc.org.tw/api/interpreter',
].filter((value): value is string => Boolean(value));
// Smaller cells keep Overpass queries responsive and allow a failed cell to
// be retried without losing the rest of the city.
const boxes: number[][] = process.env.OSM_AREA === 'quan1'
  ? [[10.752, 106.676, 10.787, 106.710]]
  : [];
if (boxes.length === 0) {
  for (let lat = 10.35; lat < 10.95; lat += 0.2) {
    for (let lon = 106.3; lon < 107; lon += 0.2) {
      boxes.push([
        Number(lat.toFixed(2)),
        Number(lon.toFixed(2)),
        Number(Math.min(lat + 0.2, 10.95).toFixed(2)),
        Number(Math.min(lon + 0.2, 107).toFixed(2)),
      ]);
    }
  }
}

const tags = process.env.OSM_ONLY_CAFE === '1'
  ? ['amenity~"^(cafe)$"']
  : [
      'amenity~"^(cafe|restaurant|fast_food|cinema|theatre|pub|bar|photo_booth)$"',
      'leisure~"^(park|garden|fitness_centre|escape_game|swimming_pool|bowling_alley)$"',
      'tourism~"^(museum|gallery|zoo|aquarium|theme_park|hotel|camp_site)$"',
      'shop~"^(books|mall|clothes|massage|photo)$"',
    ];
type SyncElement = {
  id: number;
  type: string;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
  activitySlugs?: readonly string[];
};
type SyncData = { elements: SyncElement[] };

function slug(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 95);
}
function address(tags: Record<string, string>, lat?: number, lon?: number) {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:suburb'],
    tags['addr:city'] || 'Hồ Chí Minh',
  ].filter(Boolean);
  return parts.length > 1
    ? parts.join(', ')
    : `Vị trí OSM ${lat?.toFixed(5)}, ${lon?.toFixed(5)}, TP. Hồ Chí Minh`;
}
const legacyDistrictByWard: Record<string, string> = {
  'sài gòn': 'Quận 1',
  'bến nghé': 'Quận 1',
  'bến thành': 'Quận 1',
  'cầu ông lãnh': 'Quận 1',
  'tân định': 'Quận 1',
  'đa kao': 'Quận 1',
  'nguyễn thái bình': 'Quận 1',
  'phạm ngũ lão': 'Quận 1',
  'thảo điền': 'Thành phố Thủ Đức',
  'an khánh': 'Thành phố Thủ Đức',
  'an phú': 'Thành phố Thủ Đức',
  'bình an': 'Thành phố Thủ Đức',
  'bình khánh': 'Thành phố Thủ Đức',
  'thủ thiêm': 'Thành phố Thủ Đức',
  'thạnh mỹ lợi': 'Thành phố Thủ Đức',
  'cát lái': 'Thành phố Thủ Đức',
  'bình trưng': 'Thành phố Thủ Đức',
  'võ thị sáu': 'Quận 3',
  'bàn cờ': 'Quận 3',
  'xuân hòa': 'Quận 3',
  'khánh hội': 'Quận 4',
  'xóm chiếu': 'Quận 4',
  'chợ quán': 'Quận 5',
  'bình phú': 'Quận 6',
  'phú lâm': 'Quận 6',
  'tân thuận': 'Quận 7',
  'tân quy': 'Quận 7',
  'tân phong': 'Quận 7',
  'phú mỹ': 'Quận 7',
  'rạch ông': 'Quận 8',
  'hưng phú': 'Quận 8',
  'bình thọ': 'Thành phố Thủ Đức',
  'tăng nhơn phú': 'Thành phố Thủ Đức',
  'long bình': 'Thành phố Thủ Đức',
  'hiệp phú': 'Thành phố Thủ Đức',
  'hòa hưng': 'Quận 10',
  'đầm sen': 'Quận 11',
  'phú thọ': 'Quận 11',
  'tân sơn nhì': 'Quận Tân Phú',
  'tây thạnh': 'Quận Tân Phú',
  'phú thạnh': 'Quận Tân Phú',
  'bảy hiền': 'Quận Tân Bình',
  'tân sơn': 'Quận Tân Bình',
  'hạnh thông': 'Quận Gò Vấp',
  'an nhơn': 'Quận Gò Vấp',
  'gia định': 'Quận Bình Thạnh',
  'thạnh mỹ tây': 'Quận Bình Thạnh',
  'cầu kiệu': 'Quận Phú Nhuận',
  'phú nhuận': 'Quận Phú Nhuận',
  'tân tạo': 'Quận Bình Tân',
  'an lạc': 'Quận Bình Tân',
};
function legacyDistrict(tags: Record<string, string>) {
  const explicit = tags['addr:district'] || tags['addr:county'] || '';
  const match = explicit.match(/(?:Quận|Huyện)\s*[0-9A-Za-zÀ-ỹ -]+/i);
  if (match) return match[0].replace(/\s+/g, ' ').trim();
  const ward = (tags['addr:ward'] || tags['addr:suburb'] || '')
    .toLowerCase()
    .trim();
  return legacyDistrictByWard[ward] || 'Cần xác minh quận/huyện cũ';
}
function activitySlugs(tags: Record<string, string>) {
  const mapping: Record<string, string> = {
    'amenity:cafe': 'ca-phe-tra-sua-cafe-chill',
    'amenity:restaurant': 'an-uong-an-local',
    'amenity:fast_food': 'an-uong-fast-food',
    'amenity:cinema': 'giai-tri-xem-phim',
    'amenity:theatre': 'van-hoa-nghe-thuat-xem-kich',
    'amenity:pub': 'chill-ve-dem-pub',
    'amenity:bar': 'chill-ve-dem-cocktail-bar',
    'amenity:photo_booth': 'chup-anh-photobooth',
    'leisure:park': 'ngoai-troi-dao-pho',
    'leisure:garden': 'ngoai-troi-dao-pho',
    'leisure:fitness_centre': 'the-thao-tap-gym',
    'leisure:swimming_pool': 'the-thao-boi-loi',
    'leisure:escape_game': 'giai-tri-escape-room',
    'leisure:bowling_alley': 'giai-tri-bowling',
    'tourism:museum': 'van-hoa-nghe-thuat-bao-tang',
    'tourism:gallery': 'van-hoa-nghe-thuat-gallery',
    'tourism:zoo': 'ngoai-troi-so-thu',
    'tourism:aquarium': 'giai-tri-thuy-cung',
    'tourism:theme_park': 'giai-tri-cong-vien-giai-tri',
    'tourism:hotel': 'staycation-hotel-date',
    'tourism:camp_site': 'ngoai-troi-camping',
    'shop:books': 'van-hoa-nghe-thuat-nha-sach',
    'shop:mall': 'mua-sam-i-mall',
    'shop:clothes': 'mua-sam-shopping',
    'shop:massage': 'thu-gian-lam-dep-massage',
    'shop:photo': 'chup-anh-chup-anh-studio',
  };
  return [...new Set(Object.entries(tags).map(([key, value]) => mapping[`${key}:${value}`]).filter(Boolean))];
}
function publicImageUrl(tags: Record<string, string>) {
  const direct = tags.image || tags.thumbnail || tags['image:0'];
  if (direct?.startsWith('https://')) return direct.slice(0, 1500);
  const commons = tags.wikimedia_commons || tags['wikimedia_commons:0'];
  if (commons?.startsWith('File:'))
    return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(commons.slice(5))}`;
  return null;
}
function officialWebsite(tags: Record<string, string>) {
  const value = tags.website || tags['contact:website'];
  return value?.startsWith('https://') || value?.startsWith('http://')
    ? value.slice(0, 1500)
    : null;
}
function parsedOpeningHours(tags: Record<string, string>) {
  const raw = tags.opening_hours?.trim();
  if (!raw) return undefined;
  const allDay = Object.fromEntries(
    Array.from({ length: 7 }, (_, day) => [day, { open: 0, close: 1440 }]),
  );
  if (raw === '24/7') return allDay;
  const dayIndex: Record<string, number> = {
    Mo: 0, Tu: 1, We: 2, Th: 3, Fr: 4, Sa: 5, Su: 6,
  };
  const result: Record<string, { open: number; close: number }> = {};
  for (const part of raw.split(';')) {
    const range = part.match(/(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/);
    if (!range) continue;
    const open = Number(range[1]) * 60 + Number(range[2]);
    let close = Number(range[3]) * 60 + Number(range[4]);
    if (close === 0 && range[3] === '24') close = 1440;
    if (close <= open) close += 1440;
    const days = part.match(/^\s*(Mo|Tu|We|Th|Fr|Sa|Su)(?:\s*[-–]\s*(Mo|Tu|We|Th|Fr|Sa|Su))?/);
    const indexes = days
      ? days[2]
        ? Array.from({ length: dayIndex[days[2]] - dayIndex[days[1]] + 1 }, (_, i) => dayIndex[days[1]] + i)
        : [dayIndex[days[1]]]
      : Array.from({ length: 7 }, (_, day) => day);
    for (const day of indexes) result[String(day)] = { open, close };
  }
  return Object.keys(result).length ? result : undefined;
}
function nameKey(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}
async function fetchBox(box: readonly number[]) {
  const selector = tags
    .map((tag) => {
      const [key, pattern] = tag.split('~');
      return `nwr[${key}~${pattern}](${box.join(',')});`;
    })
    .join('');
  const query = `[out:json][timeout:45];(${selector});out center tags;`;
  let lastError = 'unknown';
  for (const server of OVERPASS_SERVERS) {
    try {
      const response = await fetch(
        `${server}?data=${encodeURIComponent(query)}`,
        {
          headers: {
            'User-Agent':
              'DateQuest-OSM-Sync/1.0 (https://github.com/CongMinh03/DateSaiGon)',
          },
          signal: AbortSignal.timeout(60000),
        },
      );
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('json')) {
        lastError = `${server} returned non-JSON response`;
        continue;
      }
      if (!response.ok) {
        lastError = `${server} ${response.status}`;
        continue;
      }
      return (await response.json()) as {
        elements: Array<{
          id: number;
          type: string;
          lat?: number;
          lon?: number;
          center?: { lat: number; lon: number };
          tags?: Record<string, string>;
        }>;
      };
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
  }
  throw new Error(`Không thể truy cập Overpass: ${lastError}`);
}
async function main() {
  const activities = await db.activity.findMany({
    select: { id: true, slug: true },
  });
  const activityBySlug = new Map(
    activities.map((item) => [item.slug, item.id]),
  );
  const seen = new Set<string>();
  const existingNames = new Set(
    (await db.place.findMany({ select: { name: true } })).map((item) => nameKey(item.name)),
  );
  let fetched = 0;
  let imported = 0;
  let skipped = 0;
  const source = 'OpenStreetMap Overpass';
  for (const box of boxes) {
    let data: SyncData;
    try {
      data = await fetchBox(box);
      console.log(`OSM cell ${box.join(',')}: ${data.elements.length} elements`);
    } catch (error) {
      console.error(String(error));
      continue;
    }
    for (const item of data.elements) {
      const t = item.tags || {};
      const name = t.name || t['name:vi'] || t['name:en'];
      const point = item.center || item;
      const activityIds = (item.activitySlugs || (activitySlugs(t) as string[]))
        .map((s: string) => activityBySlug.get(s))
        .filter((id: string | undefined): id is string => Boolean(id));
      if (!name || activityIds.length === 0) {
        skipped++;
        continue;
      }
      if (existingNames.has(nameKey(name))) {
        skipped++;
        continue;
      }
      const placeAddress = address(t, point.lat, point.lon);
      const key = createHash('sha256')
        .update(
          `${name.trim().toLowerCase()}:${placeAddress.trim().toLowerCase()}`,
        )
        .digest('hex');
      if (seen.has(key)) continue;
      seen.add(key);
      fetched++;
      const existing = await db.place.findUnique({
        where: { fingerprint: key },
        select: { id: true },
      });
      if (existing) {
        const imageUrl = publicImageUrl(t);
        if (imageUrl)
          await db.place.updateMany({
            where: { id: existing.id, imageUrl: null },
            data: { imageUrl },
          });
        skipped++;
        continue;
      }
      const placeSlug = `${slug(name)}-${item.type}-${item.id}-${key.slice(0, 8)}`;
      const website = officialWebsite(t);
      const details = [
        t.cuisine && `Loại hình: ${t.cuisine}`,
        t.opening_hours && `Giờ OSM: ${t.opening_hours}`,
        (t.operator || t.brand) && `Thương hiệu: ${t.operator || t.brand}`,
      ].filter(Boolean).join('. ');
      const hours = parsedOpeningHours(t);
      await db.place.create({
        data: {
          name: name.slice(0, 150),
          slug: placeSlug,
          description: `Địa điểm được phát hiện từ OpenStreetMap; cần xác minh trước khi công khai. Tọa độ: ${point.lat}, ${point.lon}.${details ? ` ${details}.` : ''}`,
          address: placeAddress.slice(0, 250),
          area: process.env.OSM_AREA === 'quan1' ? 'Quận 1' : legacyDistrict(t),
          latitude: point.lat,
          longitude: point.lon,
          priceMin: null,
          priceMax: null,
          priceUnit: 'COUPLE',
          durationMinutes: 90,
          ...(hours ? { openingHours: hours } : {}),
          status: 'ACTIVE',
          verificationStatus: 'PENDING',
          isIllustrative: false,
          imageUrl: publicImageUrl(t),
          fingerprint: key,
          activities: {
            create: activityIds.map((activityId: string) => ({ activityId })),
          },
          sources: {
            create: {
              sourceType: 'OPENSTREETMAP',
              sourceUrl: `https://www.openstreetmap.org/${item.type}/${item.id}`,
              lastCheckedAt: new Date(),
              licenseInformation:
                '© OpenStreetMap contributors, ODbL 1.0. Imported as an unverified candidate.',
            },
          },
          ...(website ? {
            links: {
              create: {
                platform: 'WEBSITE',
                url: website,
                isOfficial: false,
              },
            },
          } : {}),
        },
      });
      imported++;
    }
  }
  console.log(
    JSON.stringify({
      fetched,
      imported,
      skipped,
      status: 'PENDING',
      source,
    }),
  );
}
main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
