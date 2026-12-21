import { siteUrl } from '@/lib/site';
import type { MetadataRoute } from 'next';
export const dynamic = 'force-static';
export default function robots(): MetadataRoute.Robots {
  return {
    sitemap: siteUrl + '/sitemap.xml',
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin',
        '/api',
        '/login',
        '/favorites',
        '/profile',
        '/couple',
        '/settings',
        '/history',
      ],
    },
  };
}
