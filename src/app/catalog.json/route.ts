import { places } from '@/lib/static-data';
export const dynamic = 'force-static';
export function GET() {
  return Response.json(
    places.map(
      ({
        slug,
        name,
        area,
        address,
        priceMax,
        priceUnit,
        durationMinutes,
        imageUrl,
        openingHours,
        activitySlugs,
      }) => ({
        slug,
        name,
        area,
        address,
        priceMax,
        priceUnit,
        durationMinutes,
        imageUrl,
        openingHours,
        activitySlugs,
      }),
    ),
  );
}
