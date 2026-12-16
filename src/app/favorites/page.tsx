'use client';
import { useAppSession } from '@/components/session-context';
import { usePlaces } from '@/components/use-places';
import { PlaceCard } from '@/components/place-card';
export default function Page() {
  const { favoriteIds, loaded } = useAppSession();
  const { places, error } = usePlaces();
  if (error)
    return <p role="alert">Chưa tải được danh sách. Hãy tải lại trang.</p>;
  if (!loaded || !places) return <p>Đang tải…</p>;
  const favorites = places.filter((p) => favoriteIds.has(p.id));
  return (
    <div className="page-shell content-page">
      <div className="page-title">
        <span className="pill">Danh sách mình cùng đi ♡</span>
        <h1>Những góc hẹn đã lưu</h1>
        <p>Danh sách này được lưu riêng trên trình duyệt của bạn.</p>
      </div>
      <div className="place-grid">
        {favorites.map((f) => (
          <PlaceCard key={f.id} place={f} saved />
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
