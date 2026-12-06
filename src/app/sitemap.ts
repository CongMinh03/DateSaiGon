import type { MetadataRoute } from 'next';
import { db } from '@/lib/prisma';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const paths = [
    '',
    '/explore',
    '/activities',
    '/random',
    '/reviews',
    '/about',
  ];
  let places: { slug: string; updatedAt: Date }[] = [];
  try {
    places = await db.place.findMany({
      where: {
        status: 'ACTIVE',
        verificationStatus: 'VERIFIED',
        isIllustrative: false,
      },
      select: { slug: true, updatedAt: true },
      take: 5000,
    });
  } catch {}
  return [
    ...paths.map((p) => ({ url: base + p })),
    ...places.map((p) => ({
      url: base + '/places/' + p.slug,
      lastModified: p.updatedAt,
    })),
  ];
}
