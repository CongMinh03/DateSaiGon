import { Reviews } from '@/components/reviews';
import { currentUser } from '@/lib/auth';
import { reviewSnapshot, reviewSelect } from '@/server/reviews';
import { notFound } from 'next/navigation';
import { MapPin, Clock, Wallet, ExternalLink } from 'lucide-react';
import { db } from '@/lib/prisma';
import { publicPlace, placeInclude, estimatedCost } from '@/server/catalog';
import { money } from '@/lib/utils';
import { Mascot } from '@/components/mascot';
import { PlaceActions } from '@/components/place-actions';
export const dynamic = 'force-dynamic';
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const place = await db.place.findFirst({
    where: { slug, ...publicPlace() },
    select: { name: true, isIllustrative: true },
  });
  return {
    title: place?.name || 'Địa điểm',
    robots: place?.isIllustrative ? { index: false, follow: false } : undefined,
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = await db.place.findFirst({
    where: { slug, ...publicPlace() },
    include: placeInclude,
  });
  if (!p) notFound();
  const cost = estimatedCost(p);
  const user = await currentUser();
  const [snapshot, mine] = await Promise.all([
    reviewSnapshot(p.id),
    user
      ? db.review.findUnique({
          where: { userId_placeId: { userId: user.id, placeId: p.id } },
          select: reviewSelect,
        })
      : null,
  ]);
  return (
    <div className="page-shell content-page" style={{ paddingTop: 40 }}>
      {p.isIllustrative && (
        <p className="notice">
          Địa điểm minh họa — tên, địa chỉ, giá và giờ mở cửa chỉ dùng để kiểm
          thử. Không dùng để tìm đường hoặc đặt lịch.
        </p>
      )}
      <div className="detail-grid">
        <div className="detail-art">
          <Mascot />
        </div>
        <div className="detail-copy">
          <span className="pill">
            {p.activities.map((a) => a.activity.name).join(' · ')}
          </span>
          <h1>{p.name}</h1>
          <p>{p.description}</p>
          <div className="detail-meta">
            <p>
              <MapPin size={20} />
              {p.address}, {p.area}
            </p>
            <p>
              <Wallet size={20} />
              {cost === null
                ? 'Chi phí chưa cập nhật'
                : `${money(cost)} / hai người (ước tính)`}
            </p>
            <p>
              <Clock size={20} />
              {p.durationMinutes} phút (thời lượng gợi ý)
            </p>
          </div>
          <div className="button-row" style={{ justifyContent: 'flex-start' }}>
            {!p.isIllustrative && (
              <a
                className="button button-outline"
                href={
                  'https://www.google.com/maps/search/?api=1&query=' +
                  encodeURIComponent(p.name + ' ' + p.address + ' ' + p.city)
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                <MapPin size={17} />
                Google Maps
              </a>
            )}
            {p.links
              .filter(
                (l) =>
                  l.isOfficial && l.verifiedAt && l.url.startsWith('https://'),
              )
              .map((l) => (
                <a
                  key={l.id}
                  className="button button-outline"
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={15} />
                  {l.platform}
                </a>
              ))}
          </div>
          <PlaceActions id={p.id} name={p.name} />
        </div>
      </div>
      <Reviews
        placeId={p.id}
        initial={snapshot}
        mine={
          mine
            ? {
                ...mine,
                createdAt: mine.createdAt.toISOString(),
                updatedAt: mine.updatedAt.toISOString(),
              }
            : null
        }
        signedIn={Boolean(user)}
        illustrative={p.isIllustrative}
      />
      <div className="source-list">
        <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>
          Thông tin & nguồn dữ liệu
        </h2>
        <p>
          Cập nhật:{' '}
          {p.updatedAt.toLocaleDateString('vi-VN', {
            timeZone: 'Asia/Ho_Chi_Minh',
          })}
          . Giá chỉ mang tính tham khảo; hãy xác nhận với địa điểm trước khi đi.
        </p>
        {p.sources.map((s) => (
          <p key={s.id}>
            {s.sourceType === 'ILLUSTRATIVE' ? (
              s.licenseInformation
            ) : (
              <>
                <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer">
                  Nguồn thông tin địa điểm
                </a>{' '}
                · {s.licenseInformation}
              </>
            )}
          </p>
        ))}
      </div>
    </div>
  );
}
