import { db } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { PlaceCard } from '@/components/place-card';
import { publicPlace, placeInclude } from '@/server/catalog';
export const dynamic = 'force-dynamic';
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const a = await db.activity.findUnique({ where: { slug } });
  if (!a) notFound();
  const places = await db.place.findMany({
    where: { ...publicPlace(), activities: { some: { activityId: a.id } } },
    include: placeInclude,
    take: 12,
  });
  return (
    <div className="page-shell content-page">
      <div className="page-title">
        <h1>{a.name}</h1>
        <p>{a.description}</p>
      </div>
      <div className="place-grid">
        {places.map((p) => (
          <PlaceCard key={p.id} place={p} />
        ))}
        {!places.length && (
          <div className="empty">
            <h3>Chưa có địa điểm đã xác minh</h3>
            <p>Tụi mình đang chuẩn bị thêm lựa chọn cho hoạt động này.</p>
          </div>
        )}
      </div>
    </div>
  );
}
