import { notFound } from 'next/navigation';
import { MapPin, Clock, Wallet, ExternalLink } from 'lucide-react';
import { db } from '@/lib/prisma';
import { publicPlace, placeInclude, estimatedCost } from '@/server/catalog';
import { money } from '@/lib/utils';
import { Mascot } from '@/components/mascot';
import { PlaceActions } from '@/components/place-actions';
import { PlaceReviews } from '@/components/place-reviews';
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
function fmtTime(mins: number) {
  const normalized = mins % 1440;
  const h = Math.floor(normalized / 60)
    .toString()
    .padStart(2, '0');
  const m = (normalized % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}
function getOpeningInfo(raw: unknown) {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, { open?: number; close?: number }>;
  const vnNow = new Date(Date.now() + 7 * 3600 * 1000);
  const day = String(vnNow.getUTCDay());
  const slot = record[day] || record['0'];
  const previous = record[String((vnNow.getUTCDay() + 6) % 7)];
  if (!slot || typeof slot.open !== 'number' || typeof slot.close !== 'number')
    return null;
  const nowMin = vnNow.getUTCHours() * 60 + vnNow.getUTCMinutes();
  if (slot.open === 0 && slot.close === 1440)
    return { range: 'Mở cửa 24 giờ', status: 'open' as const, label: 'Mở cửa 24 giờ' };
  const validPrevious: { open: number; close: number } | null =
    previous &&
    typeof previous.open === 'number' &&
    typeof previous.close === 'number'
      ? { open: previous.open, close: previous.close }
      : null;
  const overnightPrevious =
    validPrevious !== null &&
    validPrevious.close > 1440 &&
    nowMin < validPrevious.close - 1440;
  const activeSlot: { open: number; close: number } = overnightPrevious
    ? validPrevious!
    : { open: slot.open as number, close: slot.close as number };
  const isOpen = overnightPrevious || (nowMin >= slot.open && nowMin < slot.close);
  const closingSoon = isOpen && activeSlot.close - (overnightPrevious ? nowMin + 1440 : nowMin) <= 45;
  return {
    range: `${fmtTime(activeSlot.open)} – ${fmtTime(activeSlot.close)}`,
    status: closingSoon
      ? ('closing' as const)
      : isOpen
        ? ('open' as const)
        : ('closed' as const),
    label: closingSoon
      ? 'Sắp đóng cửa'
      : isOpen
        ? 'Đang mở cửa'
        : 'Đã đóng cửa',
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
  const hours = getOpeningInfo(p.openingHours);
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
          {p.imageUrl ? (
            <img
              className="detail-photo"
              src={p.imageUrl}
              alt={`Ảnh ${p.name}`}
            />
          ) : (
            <Mascot />
          )}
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
              <span>
                {p.address}, {p.area}
              </span>
            </p>
            <p>
              <Wallet size={20} />
              {cost === null
                ? 'Chi phí chưa cập nhật'
                : `${money(cost)} / 1 người (ước tính)`}
            </p>
            <p>
              <Clock size={20} />
              {hours ? (
                <>
                  Giờ mở cửa hôm nay: {hours.range}
                  <span className={'status-badge ' + hours.status}>
                    {hours.label}
                  </span>
                </>
              ) : (
                'Giờ mở cửa chưa cập nhật'
              )}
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
            {p.sources
              .filter(
                (source) =>
                  source.sourceUrl.startsWith('https://') &&
                  source.sourceUrl !== p.imageUrl &&
                  !/\.(?:jpe?g|png|webp|gif)(?:\?|$)/i.test(source.sourceUrl) &&
                  !source.sourceUrl.includes('fbcdn.net'),
              )
              .slice(0, 1)
              .map((source) => (
                <a
                  key={source.id}
                  className="button button-outline"
                  href={source.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={15} />
                  Website / Instagram
                </a>
              ))}
          </div>
          <PlaceActions id={p.id} name={p.name} />
        </div>
      </div>
      <PlaceReviews placeId={p.id} />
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
