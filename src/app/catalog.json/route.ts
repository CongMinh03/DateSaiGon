import { places } from '@/lib/static-data';
export const dynamic = 'force-static';
export function GET() {
  return Response.json(
    places.map(
      ({
        slug,
        description,
        city,
        links,
        name,
        area,
        address,
        priceMin,
        priceMax,
        priceUnit,
        referencePrice,
        durationMinutes,
        imageUrl,
        openingHours,
        activitySlugs,
      }) => ({
        slug,
        description,
        city,
        links: links
          .filter((link) => link.isOfficial && link.url.startsWith('https://'))
          .slice(0, 1),
        name,
        area,
        address,
        priceMin,
        priceMax,
        priceUnit,
        referencePrice,
        durationMinutes,
        imageUrl,
        openingHours,
        activitySlugs,
      }),
    ),
  );
}
