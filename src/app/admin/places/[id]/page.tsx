import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { PlaceEditor } from '@/components/place-editor';
import { legacyDistricts } from '@/lib/areas';
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const activities = await db.activity.findMany({
    select: { id: true, name: true, category: { select: { name: true } } },
    orderBy: [{ category: { name: 'asc' } }, { name: 'asc' }],
  });
  if (id === 'new')
    return (
      <PlaceEditor
        areas={[...legacyDistricts]}
        activities={activities}
        initial={{
          name: '',
          slug: '',
          description: '',
          address: '',
          area: '',
          priceMin: null,
          priceMax: null,
          priceUnit: 'COUPLE',
          durationMinutes: 90,
          activityIds: [],
          sourceUrl: '',
          licenseInformation: '',
        }}
      />
    );
  const p = await db.place.findUnique({
    where: { id },
    include: { activities: true, sources: { orderBy: { createdAt: 'desc' } } },
  });
  if (!p) notFound();
  return (
    <PlaceEditor
      id={id}
      areas={[...legacyDistricts]}
      activities={activities}
      initial={{
        name: p.name,
        slug: p.slug,
        description: p.description,
        address: p.address,
        area: p.area,
        priceMin: p.priceMin,
        priceMax: p.priceMax,
        priceUnit: p.priceUnit,
        durationMinutes: p.durationMinutes,
        activityIds: p.activities.map((a) => a.activityId),
        sourceUrl: p.sources[0]?.sourceUrl || '',
        licenseInformation: p.sources[0]?.licenseInformation || '',
        ...(p.openingHours ? { openingHours: p.openingHours } : {}),
      }}
    />
  );
}
