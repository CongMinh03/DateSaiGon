import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { places, bySlug } from '@/lib/static-data';
import { PlaceDetails } from '@/components/place-details';
import { Suspense } from 'react';
import { ExploreBack } from '@/components/place-actions';
import { PlaceCard } from '@/components/place-card';
export function generateStaticParams() {
  return places.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const p = bySlug.get((await params).slug);
  if (!p) notFound();
  const title = p.name + ' – ' + p.area;
  const description = [
    p.name,
    p.activities.map((a) => a.activity.name).join(', '),
    p.address,
  ]
    .join(' · ')
    .slice(0, 160);
  const url = '/places/' + p.slug;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      locale: 'vi_VN',
      type: 'website',
      siteName: 'Hẹn Đâu Đây?',
    },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = bySlug.get(slug);
  if (!p) notFound();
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
        <Suspense
          fallback={
            <Link href="/explore" className="breadcrumb-back">
              Khám phá
            </Link>
          }
        >
          <ExploreBack>
            <ArrowLeft size={15} /> Khám phá
          </ExploreBack>
        </Suspense>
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
      <PlaceDetails place={p} />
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
          Giá chỉ mang tính tham khảo. Hãy xác nhận với địa điểm trước khi đi.
        </p>
        {p.sources.map((s, index) => (
          <p key={index}>
            {s.sourceType === 'ILLUSTRATIVE' ||
            !s.sourceUrl?.startsWith('https://') ? (
              s.licenseInformation
            ) : (
              <>
                <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer">
                  Nguồn thông tin địa điểm
                </a>
                {s.licenseInformation && ' · ' + s.licenseInformation}
              </>
            )}
          </p>
        ))}
      </div>
    </div>
  );
}
