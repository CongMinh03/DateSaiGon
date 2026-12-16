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
        key="new"
        areas={[...legacyDistricts]}
        activities={activities}
        initial={{
          name: '',
          slug: '',
          description: '',
          address: '',
          area: '',
          latitude: null,
          longitude: null,
          priceMin: null,
          priceMax: null,
          priceUnit: 'PERSON',
          activityIds: [],
          imageUrl: '',
          sourceUrl: '',
          licenseInformation: '',
        }}
      />
    );
  const p = await db.place.findUnique({
    where: { id },
    include: {
      activities: true,
      sources: { orderBy: { createdAt: 'desc' } },
      links: { where: { isOfficial: true } },
    },
  });
  if (!p) notFound();

  const areaOptions = legacyDistricts.includes(
    p.area as (typeof legacyDistricts)[number],
  )
    ? [...legacyDistricts]
    : [p.area, ...legacyDistricts];

  return (
    <PlaceEditor
      key={p.id}
      id={id}
      areas={areaOptions}
      activities={activities}
      initial={{
        name: p.name,
        slug: p.slug,
        description: p.description,
        address: p.address,
        area: p.area,
        latitude: p.latitude,
        longitude: p.longitude,
        priceMin: p.priceMin,
        priceMax: p.priceMax,
        priceUnit: p.priceUnit,
        activityIds: p.activities.map((a) => a.activityId),
        imageUrl: p.imageUrl || '',
        sourceUrl: p.links[0]?.url || p.sources[0]?.sourceUrl || '',
        licenseInformation: p.sources[0]?.licenseInformation || '',
        ...(p.openingHours ? { openingHours: p.openingHours } : {}),
      }}
    />
  );
}
