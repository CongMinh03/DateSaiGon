'use client';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { activities, home, filterPlaces } from '@/lib/static-catalog';
import { usePlaces } from '@/components/use-places';
import Link from 'next/link';
import { Search, X, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { filtersSchema } from '@/lib/validation';
import { PlaceCard } from '@/components/place-card';
import { Pagination } from '@/components/pagination';
import { PlaceSearchInput } from '@/components/place-search-input';

export default function Page() {
  return (
    <Suspense fallback={<p>Đang tải…</p>}>
      <Explore />
    </Suspense>
  );
}
function Explore() {
  const [expanded, setExpanded] = useState(false);
  const params = useSearchParams();
  const query = Object.fromEntries(params.entries());
  const { places, error } = usePlaces();
  if (error)
    return <p role="alert">Chưa tải được địa điểm. Hãy tải lại trang.</p>;
  if (!places) return <p>Đang tải địa điểm…</p>;
  const milestone = Math.floor(places.length / 1000) * 1000;
  const placeCount =
    milestone > 0 && places.length > milestone
      ? `Hơn ${milestone.toLocaleString('vi-VN')}`
      : places.length.toLocaleString('vi-VN');
  const parsed = filtersSchema.safeParse(query);
  const filters = parsed.success ? parsed.data : filtersSchema.parse({});
  const results = filterPlaces(places, {
    ...filters,
    activity: query.activity,
  });
  const pages = Math.ceil(results.length / 12),
    page = Math.min(filters.page, pages || 1);
  const data = {
    items: results.slice((page - 1) * 12, page * 12),
    total: results.length,
    page,
    pages,
  };
  const mainCategories = home.categories.filter(
    (c) => c.slug !== 'cafe' && c.slug !== 'van-hoa',
  );
  const categoryNameMap = new Map(home.categories.map((c) => [c.slug, c.name]));

  function buildUrl(overrides: Record<string, string | null>) {
    const p = new URLSearchParams();
    if (filters.q) p.set('q', filters.q);
    if (filters.area) p.set('area', filters.area);
    if (filters.category) p.set('category', filters.category);
    if (filters.indoor) p.set('indoor', filters.indoor);
    if (filters.budget !== undefined) p.set('budget', String(filters.budget));
    if (query.activity) p.set('activity', query.activity);
    for (const [k, v] of Object.entries(overrides)) {
      if (v === null || v === '') p.delete(k);
      else p.set(k, v);
    }
    p.delete('page');
    const s = p.toString();
    return s ? `/explore?${s}` : '/explore';
  }

  function pageLink(page: number) {
    const p = new URLSearchParams(query);
    p.set('page', page.toString());
    return '/explore?' + p;
  }

  const activeChips: { label: string; removeHref: string }[] = [];
  if (filters.q)
    activeChips.push({
      label: `Từ khóa: "${filters.q}"`,
      removeHref: buildUrl({ q: null }),
    });
  if (filters.area)
    activeChips.push({
      label: filters.area,
      removeHref: buildUrl({ area: null }),
    });
  if (filters.category)
    activeChips.push({
      label: categoryNameMap.get(filters.category) || filters.category,
      removeHref: buildUrl({ category: null }),
    });
  if (query.activity)
    activeChips.push({
      label:
        activities.find((a) => a.slug === query.activity)?.name ||
        query.activity,
      removeHref: buildUrl({ activity: null }),
    });
  if (filters.indoor)
    activeChips.push({
      label: filters.indoor === 'true' ? 'Trong nhà' : 'Ngoài trời',
      removeHref: buildUrl({ indoor: null }),
    });
  if (filters.budget !== undefined)
    activeChips.push({
      label:
        filters.budget === 0
          ? 'Miễn phí'
          : `Đến ${(filters.budget / 1000).toLocaleString('vi-VN')}k / người`,
      removeHref: buildUrl({ budget: null }),
    });

  return (
    <div className="page-shell content-page explore-page">
      <div className="page-title">
        <span className="pill">{placeCount} địa điểm tại TP.HCM</span>
        <h1>Hẹn nhau ở một góc thật xinh.</h1>
        <p>Chọn nhanh chủ đề, lọc theo quận hoặc ngân sách chỉ với 1 chạm.</p>
      </div>
      {home.demo && (
        <p className="notice">
          Đang xem dữ liệu minh họa để thử chức năng; không phải địa điểm thực
          tế.
        </p>
      )}
      <form
        className="filter-form explore-filter-clean panel"
        action="/explore"
      >
        {filters.category && (
          <input type="hidden" name="category" value={filters.category} />
        )}
        {query.activity && (
          <input type="hidden" name="activity" value={query.activity} />
        )}
        <PlaceSearchInput defaultValue={filters.q} />
        <button
          type="button"
          className="explore-options-toggle"
          aria-expanded={expanded}
          aria-controls="explore-options"
          onClick={() => setExpanded(!expanded)}
        >
          <SlidersHorizontal size={16} />
          {expanded ? 'Thu gọn' : 'Bộ lọc'}
        </button>
        <div id="explore-options" className={expanded ? 'expanded' : ''}>
          <label className="field">
            Khu vực
            <select key={filters.area} name="area" defaultValue={filters.area}>
              <option value="">Tất cả khu vực</option>
              {home.areas.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Không gian
            <select
              key={filters.indoor}
              name="indoor"
              defaultValue={filters.indoor || ''}
            >
              <option value="">Tất cả</option>
              <option value="true">Trong nhà</option>
              <option value="false">Ngoài trời</option>
            </select>
          </label>
          <label className="field">
            Ngân sách / 1 người
            <select
              key={filters.budget}
              name="budget"
              defaultValue={filters.budget?.toString() || ''}
            >
              <option value="">Chưa giới hạn</option>
              <option value="0">Miễn phí</option>
              <option value="200000">Đến 200.000đ</option>
              <option value="500000">Đến 500.000đ</option>
              <option value="1000000">Đến 1.000.000đ</option>
            </select>
          </label>
        </div>
        <button type="submit" className="button button-primary">
          <Search size={17} />
          Tìm kiếm
        </button>
      </form>

      <div className="explore-quick-cats" aria-label="Chọn nhanh chủ đề">
        <Link
          href={buildUrl({ category: null, activity: null })}
          className={`ux-chip${!filters.category && !query.activity ? ' is-active' : ''}`}
        >
          Tất cả
        </Link>
        <Link
          href={buildUrl({
            category: null,
            activity: 'chup-anh-photobooth',
          })}
          className={`ux-chip${query.activity === 'chup-anh-photobooth' ? ' is-active' : ''}`}
        >
          📸 Photobooth
        </Link>
        {mainCategories.map((c) => (
          <Link
            key={c.id}
            href={buildUrl({ category: c.slug, activity: null })}
            className={`ux-chip${filters.category === c.slug && !query.activity ? ' is-active' : ''}`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {filters.budget !== undefined && (
        <p className="budget-note">
          {filters.budget === 0
            ? 'Chỉ hiển thị địa điểm có giá 0đ được ghi nhận.'
            : 'Lọc theo mức cao nhất của khoảng giá tham khảo. Với nơi chỉ có giá khởi điểm hoặc chưa rõ giá, hãy hỏi trước khi đi.'}
        </p>
      )}
      <div className="explore-meta-row">
        <p className="count-line" style={{ margin: 0 }}>
          <strong>{data.total.toLocaleString('vi-VN')}</strong> địa điểm phù hợp
          · Trang {data.page} / {Math.max(1, data.pages)}
        </p>
        {activeChips.length > 0 && (
          <div
            className="explore-active-inline"
            aria-label="Bộ lọc đang áp dụng"
          >
            {activeChips.map((chip) => (
              <Link
                key={chip.label}
                href={chip.removeHref}
                className="active-filter-chip"
                title={`Bỏ lọc ${chip.label}`}
              >
                <span>{chip.label}</span>
                <X size={12} />
              </Link>
            ))}
            <Link href="/explore" className="active-filter-clear">
              <RotateCcw size={12} />
              Xóa lọc
            </Link>
          </div>
        )}
      </div>
      <div
        key={[
          filters.q,
          filters.area,
          filters.category,
          filters.indoor,
          filters.budget,
          query.activity,
        ].join('|')}
        className="place-grid place-grid-live"
      >
        {data.items.map((p) => (
          <PlaceCard key={p.id} place={p} exploreQuery={params.toString()} />
        ))}
        {!data.items.length && (
          <div className="empty">
            <Search />
            <h3>Chưa tìm thấy góc hẹn phù hợp</h3>
            <p>
              Thử mở rộng khu vực hoặc ngân sách nhé. Địa điểm chưa có giá sẽ
              không xuất hiện khi bạn giới hạn ngân sách.
            </p>
            <Link
              href="/explore"
              className="button button-outline"
              style={{ marginTop: 20 }}
            >
              Xóa bộ lọc
            </Link>
          </div>
        )}
      </div>
      <Pagination page={data.page} pages={data.pages} hrefForPage={pageLink} />
    </div>
  );
}
