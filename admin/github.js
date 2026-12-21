import { createHash } from 'node:crypto';
import { z } from 'zod';

const branch = 'static-version';
const path = 'repos/CongMinh03/DateSaiGon/contents/prisma/data/hcm-places.json';
const hex = z.string().regex(/^[0-9a-f]{40}$/);
const slug = z
  .string()
  .max(160)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const url = z
  .url()
  .max(2048)
  .refine(
    (value) =>
      URL.canParse(value) &&
      value.startsWith('https://') &&
      !new URL(value).username &&
      !new URL(value).password,
  );
const text = (n) => z.string().trim().min(1).max(n);
const fields = z
  .object({
    name: text(150),
    address: text(300),
    area: text(100),
    description: text(5000),
    openingHours: z
      .object({
        0: z
          .object({
            open: z.number().int().min(0).max(1439),
            close: z.number().int().min(1).max(2879),
          })
          .strict()
          .refine(
            (slot) => slot.close > slot.open && slot.close - slot.open <= 1440,
          ),
      })
      .strict()
      .nullable()
      .optional(),
    priceUnit: z.enum(['PERSON', 'COUPLE', 'HOUR', 'NIGHT', 'VISIT']),
    price: z.number().int().min(0).max(100000000).nullable(),
    activitySlugs: z.array(slug).min(1).max(100),
    imageUrl: z
      .union([
        url.refine((value) => {
          if (!URL.canParse(value)) return false;
          const host = new URL(value).hostname;
          return (
            [
              'lh3.googleusercontent.com',
              'commons.wikimedia.org',
              'upload.wikimedia.org',
            ].includes(host) || host.endsWith('.fbcdn.net')
          );
        }),
        z
          .string()
          .regex(
            /^\/uploads\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpg|jpeg|webp|avif)$/i,
          ),
      ])
      .nullable(),
    website: z.union([url, z.literal('')]),
  })
  .strict();
const schema = z
  .object({
    sha: hex,
    changes: z
      .array(z.object({ slug, fields: fields.nullable() }).strict())
      .min(1)
      .max(200),
  })
  .strict();
export class PublishError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const conflict = () =>
  new PublishError(
    409,
    'Dữ liệu GitHub đã thay đổi. Hãy xuất bản nháp để giữ lại, tải lại trang rồi áp dụng thay đổi trên bản mới.',
  );
export function githubClient() {
  const token = process.env.ADMIN_GITHUB_TOKEN;
  if (!token) return null;
  return async (endpoint, options) => {
    const res = await fetch('https://api.github.com/' + endpoint, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: 'Bearer ' + token,
        'User-Agent': 'DateSaiGon-admin',
      },
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
    });
    return res;
  };
}
async function request(client, body) {
  const response = await client(path + (body ? '' : '?ref=' + branch), {
    method: body ? 'PUT' : 'GET',
    headers: {
      Accept: body
        ? 'application/vnd.github+json'
        : 'application/vnd.github.raw+json',
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status === 409 || response.status === 422) throw conflict();
  if (!response.ok)
    throw new PublishError(
      502,
      'Không truy cập được GitHub. Kiểm tra quyền Contents và nhánh static-version.',
    );
  return response;
}
export async function latest(client) {
  const bytes = Buffer.from(await (await request(client)).arrayBuffer());
  const sha = createHash('sha1')
    .update('blob ' + bytes.length + '\0')
    .update(bytes)
    .digest('hex');
  const catalog = JSON.parse(bytes.toString());
  if (!Array.isArray(catalog.places) || !Array.isArray(catalog.collections))
    throw Error('Invalid catalog');
  return { catalog, sha };
}
export async function publish(client, input, taxonomy) {
  const parsed = schema.safeParse(input);
  const invalid = () =>
    new PublishError(
      400,
      'Kiểm tra lại tên, slug, khu vực, hoạt động, giá và các liên kết.',
    );
  if (!parsed.success) throw invalid();
  const { sha, changes } = parsed.data;
  const latestData = await latest(client);
  if (latestData.sha !== sha) throw conflict();
  const { catalog } = latestData;
  const areas = new Set(catalog.places.map((p) => p.area));
  const activities = new Set(
    taxonomy.flatMap((c) => c.activities.map((a) => a.slug)),
  );
  const seen = new Set();
  for (const change of changes) {
    const { slug, fields: f } = change;
    if (seen.has(slug)) throw invalid();
    seen.add(slug);
    const existing = catalog.places.find((p) => p.slug === slug);
    if (!f) {
      if (!existing) throw invalid();
      catalog.places = catalog.places.filter((p) => p !== existing);
      for (const c of catalog.collections)
        c.placeSlugs = c.placeSlugs.filter((s) => s !== slug);
      continue;
    }
    const { website, price, ...values } = f;
    if (
      new Set(f.activitySlugs).size !== f.activitySlugs.length ||
      !areas.has(f.area) ||
      !f.activitySlugs.every((id) => activities.has(id))
    )
      throw invalid();
    const p = existing ?? {
      slug,
      city: catalog.city,
      latitude: null,
      longitude: null,
      priceMin: null,
      priceMax: null,
      durationMinutes: 90,
      openingHours: null,
      links: [],
      sources: [],
    };
    Object.assign(p, values);
    if ((p.priceMax ?? p.priceMin) !== price) p.priceMin = p.priceMax = price;
    const link = p.links.find(
      (l) => l.isOfficial && l.url.startsWith('https://'),
    );
    if (link && website) link.url = website;
    else if (link) p.links = p.links.filter((l) => l !== link);
    else if (website)
      p.links.push({ platform: 'WEBSITE', url: website, isOfficial: true });
    if (!existing) catalog.places.unshift(p);
  }
  catalog.totalPlaces = catalog.places.length;
  catalog.generatedAt = new Date().toISOString();
  const bytes = Buffer.from(JSON.stringify(catalog, null, 2) + '\n');
  const result = await (
    await request(client, {
      message: 'Update ' + changes.length + ' place(s) via Hẹn Đâu Đây admin',
      branch,
      sha,
      content: bytes.toString('base64'),
    })
  ).json();
  return {
    sha: hex.parse(result.content.sha),
    commit: hex.parse(result.commit.sha),
  };
}
