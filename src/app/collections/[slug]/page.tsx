import { db } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { publicPlace, placeInclude, userFavoriteIds } from '@/server/catalog';
import { PlaceCard } from '@/components/place-card';
export const dynamic = 'force-dynamic';
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [c, favIds] = await Promise.all([
    db.collection.findUnique({
      where: { slug },
      include: {
        places: {
          where: { place: publicPlace() },
          include: { place: { include: placeInclude } },
          take: 12,
        },
      },
    }),
    userFavoriteIds(),
  ]);
  if (!c) notFound();
  return (
    <div className="page-shell content-page">
      <div className="page-title">
        <h1>{c.name}</h1>
        <p>{c.description}</p>
      </div>
      <div className="place-grid">
        {c.places.map((p) => (
          <PlaceCard key={p.placeId} place={p.place} saved={favIds.has(p.placeId)} />
        ))}
      </div>
    </div>
  );
}
