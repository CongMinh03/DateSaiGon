import { db } from '@/lib/prisma';
import { publicPlace, placeInclude, userFavoriteIds } from '@/server/catalog';
import { PlaceCard } from '@/components/place-card';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Địa điểm được yêu thích' };
export default async function Page() {
  const [places, favIds] = await Promise.all([
    db.place.findMany({
      where: { ...publicPlace(), favorites: { some: {} } },
      include: placeInclude,
      orderBy: { favorites: { _count: 'desc' } },
      take: 12,
    }),
    userFavoriteIds(),
  ]);
  return (
    <div className="page-shell content-page">
      <div className="page-title">
        <span className="pill">Những nơi được giữ lại trong tim</span>
        <h1>Địa điểm được yêu thích</h1>
        <p>Xếp theo số lượt lưu thực tế trong ứng dụng.</p>
      </div>
      <div className="place-grid">
        {places.map((p) => (
          <PlaceCard key={p.id} place={p} saved={favIds.has(p.id)} />
        ))}
        {!places.length && (
          <div className="empty">
            <h3>Chưa đủ lượt lưu để xếp hạng</h3>
            <p>
              Các địa điểm được yêu thích sẽ xuất hiện ở đây khi có dữ liệu.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
