import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { db } from '@/lib/prisma';
import { publicPlace, placeInclude } from '@/server/catalog';
import { PlaceCard } from '@/components/place-card';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Địa điểm yêu thích',
  robots: { index: false, follow: false },
};
export default async function Page() {
  const user = await currentUser();
  if (!user) redirect('/login');
  const favorites = await db.favorite.findMany({
    where: { userId: user.id, place: publicPlace() },
    include: { place: { include: placeInclude } },
    take: 100,
    orderBy: { createdAt: 'desc' },
  });
  return (
    <div className="page-shell content-page">
      <div className="page-title">
        <span className="pill">Danh sách mình cùng đi ♡</span>
        <h1>Những góc hẹn đã lưu</h1>
        <p>Dành một chỗ cho những cuộc hẹn sắp tới.</p>
      </div>
      <div className="place-grid">
        {favorites.map((f) => (
          <PlaceCard key={f.placeId} place={f.place} saved />
        ))}
        {!favorites.length && (
          <div className="empty">
            <h3>Chưa có địa điểm yêu thích</h3>
            <p>Chạm vào trái tim trên thẻ địa điểm để lưu vào đây nhé.</p>
          </div>
        )}
      </div>
    </div>
  );
}
