import Link from 'next/link';
import { Search } from 'lucide-react';
import { filtersSchema } from '@/lib/validation';
import { homeData, listPlaces, userFavoriteIds } from '@/server/catalog';
import { PlaceCard } from '@/components/place-card';
import { Pagination } from '@/components/pagination';
import { PlaceSearchInput } from '@/components/place-search-input';
export const metadata = { title: 'Khám phá địa điểm' };
export const dynamic = 'force-dynamic';
export default async function Explore({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const query = await searchParams;
  const parsed = filtersSchema.safeParse(query);
  const filters = parsed.success ? parsed.data : filtersSchema.parse({});
  const [home, data, favIds] = await Promise.all([
    homeData(),
    listPlaces(filters).catch(() => ({
      items: [],
      total: 0,
      pages: 0,
      page: 1,
    })),
    userFavoriteIds(),
  ]);
  function pageLink(page: number) {
    const p = new URLSearchParams(query);
    p.set('page', page.toString());
    return '/explore?' + p;
  }
  return (
    <div className="page-shell content-page">
      <div className="page-title">
        <span className="pill">Một nơi mới, một câu chuyện mới</span>
        <h1>Hẹn nhau ở một góc thật xinh.</h1>
        <p>Chọn theo sở thích, khu vực và ngân sách của bạn.</p>
      </div>
      {home.demo && (
        <p className="notice">
          Đang xem dữ liệu minh họa để thử chức năng; không phải địa điểm thực
          tế.
        </p>
      )}
      <form className="filter-form panel" action="/explore">
        <PlaceSearchInput defaultValue={filters.q} />
        <label className="field">
          Khu vực
          <select name="area" defaultValue={filters.area}>
            <option value="">Tất cả khu vực</option>
            {home.areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Hoạt động
          <select name="category" defaultValue={filters.category}>
            <option value="">Tất cả hoạt động</option>
            {home.categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Không gian
          <select name="indoor" defaultValue={filters.indoor || ''}>
            <option value="">Tất cả không gian</option>
            <option value="true">Trong nhà</option>
            <option value="false">Ngoài trời</option>
          </select>
        </label>
        <label className="field">
          Ngân sách / 1 người
          <select name="budget" defaultValue={filters.budget?.toString() || ''}>
            <option value="">Chưa giới hạn</option>
            <option value="200000">Đến 200.000đ</option>
            <option value="500000">Đến 500.000đ</option>
            <option value="1000000">Đến 1.000.000đ</option>
          </select>
        </label>
        <button className="button button-primary">
          <Search size={17} />
          Tìm kiếm
        </button>
      </form>
      <p className="count-line">
        {data.total} địa điểm phù hợp · Trang {data.page} /{' '}
        {Math.max(1, data.pages)}
      </p>
      <div
        key={[filters.q, filters.area, filters.category, filters.indoor, filters.budget].join('|')}
        className="place-grid place-grid-live"
      >
        {data.items.map((p) => (
          <PlaceCard key={p.id} place={p} saved={favIds.has(p.id)} />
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
