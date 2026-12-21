import type { MetadataRoute } from 'next';
import { places, collections } from '@/lib/static-data';
import { siteUrl } from '@/lib/site';
export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    '/',
    '/explore',
    '/activities',
    '/random',
    '/collections',
    '/about',
    '/privacy',
    '/terms',
    ...collections.map((c) => '/collections/' + c.slug),
    ...places.map((p) => '/places/' + p.slug),
  ].map((path) => ({ url: siteUrl + path }));
}
