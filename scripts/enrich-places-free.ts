import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PrismaClient } from '@prisma/client';

/**
 * 100% free, zero-API-key place enricher:
 * 1) Reads og:image & meta description from each place's official website link.
 * 2) Falls back to Vietnamese Wikipedia / Wikimedia Commons public APIs.
 * 3) Saves valid images locally into public/uploads/places/ so they load fast
 *    under CSP 'self' and never break from expiring external URLs.
 *
 * Optional env vars:
 *   ENRICH_LIMIT="100"   (default 100 places per run)
 */

const db = new PrismaClient();
const LIMIT = Math.min(500, Math.max(1, Number(process.env.ENRICH_LIMIT || '100') || 100));
const UPLOAD_DIR = join(process.cwd(), 'public', 'uploads', 'places');
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const USER_AGENT = 'HenDauDayBot/1.0 (+https://localhost; local dev enricher)';

function isSafePublicUrl(raw: string): URL | null {
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    const host = u.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      host === '::1'
    ) {
      return null;
    }
    return u;
  } catch {
    return null;
  }
}

function extractMeta(html: string, key: string): string | null {
  const patterns = [
    new RegExp(
      `<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`,
      'i',
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`,
      'i',
    ),
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m?.[1]) return m[1].trim();
  }
  return null;
}

function extFromContentType(ct: string): string | null {
  const clean = ct.split(';')[0].trim().toLowerCase();
  if (clean === 'image/jpeg' || clean === 'image/jpg') return 'jpg';
  if (clean === 'image/png') return 'png';
  if (clean === 'image/webp') return 'webp';
  return null;
}

async function downloadImage(urlStr: string, slug: string): Promise<string | null> {
  const parsed = isSafePublicUrl(urlStr);
  if (!parsed) return null;
  try {
    const res = await fetch(parsed.toString(), {
      headers: { 'User-Agent': USER_AGENT, Accept: 'image/*' },
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const ext = extFromContentType(res.headers.get('content-type') || '');
    if (!ext) return null;
    const lenHeader = Number(res.headers.get('content-length') || '0');
    if (lenHeader > MAX_IMAGE_BYTES) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1500 || buf.length > MAX_IMAGE_BYTES) return null;

    if (!existsSync(UPLOAD_DIR)) mkdirSync(UPLOAD_DIR, { recursive: true });
    const safeName = slug.replace(/[^a-z0-9-]/gi, '').slice(0, 70) || 'place';
    const fileName = `${safeName}.${ext}`;
    writeFileSync(join(UPLOAD_DIR, fileName), buf);
    return `/uploads/places/${fileName}`;
  } catch {
    return null;
  }
}

async function fetchWebsiteMeta(
  siteUrl: string,
): Promise<{ image: string | null; description: string | null }> {
  const parsed = isSafePublicUrl(siteUrl);
  if (!parsed) return { image: null, description: null };
  try {
    const res = await fetch(parsed.toString(), {
      headers: { 'User-Agent': USER_AGENT, Accept: 'text/html' },
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { image: null, description: null };
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('text/html')) return { image: null, description: null };
    const html = (await res.text()).slice(0, 120000);
    const rawImg =
      extractMeta(html, 'og:image') || extractMeta(html, 'twitter:image');
    const resolvedImg = rawImg ? new URL(rawImg, parsed).toString() : null;
    const desc =
      extractMeta(html, 'og:description') || extractMeta(html, 'description');
    return {
      image: resolvedImg,
      description: desc && desc.length >= 20 ? desc.slice(0, 400) : null,
    };
  } catch {
    return { image: null, description: null };
  }
}

function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const GENERIC_WIKI_TITLES = new Set([
  'thanh pho ho chi minh',
  'sai gon',
  'viet nam',
  'quan 1',
  'quan 2',
  'quan 3',
  'quan 4',
  'quan 5',
  'quan 6',
  'quan 7',
  'quan 8',
  'quan 10',
  'quan 11',
  'quan 12',
  'binh thanh',
  'phu nhuan',
  'tan binh',
  'tan phu',
  'go vap',
  'thu duc',
  'thanh pho thu duc',
  'thao dien',
  'cho lon',
  'ben thanh',
  'phu my hung',
]);

async function fetchWikipediaImage(
  placeName: string,
  wikiSourceUrl?: string,
): Promise<string | null> {
  // 1. If the place has an explicit Vietnamese Wikipedia URL, fetch that exact page's main image.
  if (wikiSourceUrl && wikiSourceUrl.includes('vi.wikipedia.org/wiki/')) {
    try {
      const title = decodeURIComponent(
        wikiSourceUrl.split('vi.wikipedia.org/wiki/')[1].split('#')[0],
      );
      const res = await fetch(
        `https://vi.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=pageimages&piprop=thumbnail&pithumbsize=800&format=json`,
        {
          headers: { 'User-Agent': USER_AGENT },
          signal: AbortSignal.timeout(8000),
        },
      );
      if (res.ok) {
        const json = (await res.json()) as {
          query?: { pages?: Record<string, { thumbnail?: { source?: string } }> };
        };
        const page = Object.values(json.query?.pages || {})[0];
        if (page?.thumbnail?.source) return page.thumbnail.source;
      }
    } catch {
      // fall through
    }
  }

  // 2. Strict exact-title search ONLY (never fuzzy match generic city/church articles).
  const normPlace = normalizeText(placeName);
  if (normPlace.length < 4) return null;
  try {
    const res = await fetch(
      `https://vi.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(placeName)}&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=800&format=json`,
      {
        headers: { 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          { title?: string; missing?: string; thumbnail?: { source?: string } }
        >;
      };
    };
    const pages = Object.values(json.query?.pages || {});
    for (const page of pages) {
      if (page.missing !== undefined || !page.title || !page.thumbnail?.source) {
        continue;
      }
      const normTitle = normalizeText(page.title);
      if (GENERIC_WIKI_TITLES.has(normTitle)) continue;
      if (normTitle.includes(normPlace) || normPlace.includes(normTitle)) {
        return page.thumbnail.source;
      }
    }
    return null;
  } catch {
    return null;
  }
}

async function main() {
  const onlyOfficial = process.env.ONLY_OFFICIAL === '1';
  const places = await db.place.findMany({
    where: {
      isIllustrative: false,
      imageUrl: null,
      ...(onlyOfficial ? { links: { some: { isOfficial: true } } } : {}),
    },
    include: { links: true, sources: true },
    orderBy: { createdAt: 'desc' },
    take: LIMIT,
  });

  console.log(`Tìm thấy ${places.length} địa điểm chưa có ảnh cần làm giàu...`);

  let updatedImages = 0;
  let updatedDescriptions = 0;
  let failed = 0;

  let cursor = 0;
  const CONCURRENCY = 6;

  async function worker() {
    while (cursor < places.length) {
      const place = places[cursor++];
      let localImage: string | null = null;
      let betterDescription: string | null = null;

      const website = place.links.find(
        (l) => l.isOfficial && l.url.startsWith('http'),
      )?.url;
      if (website) {
        const meta = await fetchWebsiteMeta(website);
        if (meta.image) {
          localImage = await downloadImage(meta.image, place.slug);
        }
        if (
          meta.description &&
          place.description.startsWith('Địa điểm được phát hiện từ OpenStreetMap')
        ) {
          betterDescription = meta.description;
        }
      }

      if (!localImage) {
        const wikiSource = place.sources.find((s) =>
          s.sourceUrl.includes('vi.wikipedia.org/wiki/'),
        )?.sourceUrl;
        if (wikiSource) {
          const wikiImg = await fetchWikipediaImage(place.name, wikiSource);
          if (wikiImg) {
            localImage = await downloadImage(wikiImg, place.slug);
          }
        }
      }

      if (localImage || betterDescription) {
        await db.place.update({
          where: { id: place.id },
          data: {
            ...(localImage ? { imageUrl: localImage } : {}),
            ...(betterDescription ? { description: betterDescription } : {}),
          },
        });
        if (localImage) updatedImages++;
        if (betterDescription) updatedDescriptions++;
      } else {
        failed++;
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  console.log(
    JSON.stringify(
      {
        checked: places.length,
        updatedImages,
        updatedDescriptions,
        noImageFound: failed,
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
