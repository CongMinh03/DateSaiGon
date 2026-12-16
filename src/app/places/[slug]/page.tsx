import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  MapPin,
  Clock,
  Wallet,
  ExternalLink,
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';
import { places, bySlug } from '@/lib/static-data';
import { personCost } from '@/features/engine';
import { OpeningInfo } from '@/components/opening-info';
import { money } from '@/lib/utils';
import { ActivityIllustration } from '@/components/activity-illustration';
import { PlaceActions } from '@/components/place-actions';
import { PlaceCard } from '@/components/place-card';
export function generateStaticParams() {
  return places.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return { title: bySlug.get((await params).slug)?.name };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = bySlug.get(slug);
  if (!p) notFound();
  const cost = personCost(p.priceMax, p.priceUnit, p.durationMinutes);
  const primaryCat = p.activities[0]?.activity.category;
  const relatedPlaces = places
    .filter(
      (x) =>
        x.slug !== slug &&
        x.area === p.area &&
        x.activities.some((a) => a.activity.category.slug === primaryCat?.slug),
    )
    .slice(0, 3);
  return (
    <div className="page-shell content-page" style={{ paddingTop: 28 }}>
      <nav className="detail-breadcrumb" aria-label="Điều hướng">
        <Link href="/explore" className="breadcrumb-back">
          <ArrowLeft size={15} />
          Khám phá
        </Link>
        <ChevronRight size={14} className="breadcrumb-sep" />
        <Link href={'/explore?area=' + encodeURIComponent(p.area)}>
          {p.area}
        </Link>
        {primaryCat && (
          <>
            <ChevronRight size={14} className="breadcrumb-sep" />
            <Link href={'/explore?category=' + primaryCat.slug}>
              {primaryCat.name}
            </Link>
          </>
        )}
      </nav>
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
            <ActivityIllustration
              categorySlug={p.activities[0]?.activity.category.slug}
              activitySlug={p.activities[0]?.activity.slug}
              label={
                p.activities[0]?.activity.name ||
                p.activities[0]?.activity.category.name ||
                'Địa điểm'
              }
              large
            />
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
                {p.address.includes(p.area)
                  ? p.address
                  : p.address + ', ' + p.area}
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
              <OpeningInfo raw={p.openingHours} />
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
              .filter((l) => l.isOfficial && l.url.startsWith('https://'))
              .slice(0, 1)
              .map((l) => (
                <a
                  key={l.url}
                  className="button button-outline"
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={15} />
                  Website
                </a>
              ))}
          </div>
          <PlaceActions name={p.name} />
        </div>
      </div>
      {relatedPlaces.length > 0 && (
        <section className="section" style={{ marginTop: 42 }}>
          <div className="section-heading">
            <div>
              <h2>Gợi ý thêm tại {p.area}</h2>
              <p>Những địa điểm cùng khu vực bạn có thể ghé thử.</p>
            </div>
            <Link
              href={'/explore?area=' + encodeURIComponent(p.area)}
              className="text-link"
            >
              Xem thêm ở {p.area}
            </Link>
          </div>
          <div className="place-grid">
            {relatedPlaces.map((rel) => (
              <PlaceCard key={rel.id} place={rel} />
            ))}
          </div>
        </section>
      )}
      <div className="source-list">
        <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>
          Thông tin & nguồn dữ liệu
        </h2>
        <p>
          Giá chỉ mang tính tham khảo; hãy xác nhận với địa điểm trước khi đi.
        </p>
        {p.sources.map((s) => (
          <p key={s.sourceUrl}>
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
