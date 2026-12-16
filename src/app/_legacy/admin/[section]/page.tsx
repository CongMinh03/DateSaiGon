import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Prisma } from '@prisma/client';
import {
  Search,
  Plus,
  Pencil,
  ExternalLink,
  Image as ImageIcon,
  MapPin,
  RotateCcw,
} from 'lucide-react';
import { ModerateReview } from '@/components/moderate-review';
import { TaxonomyEditor } from '@/components/taxonomy-editor';
import { Pagination } from '@/components/pagination';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/prisma';
import {
  DeletePlaceButton,
  ImportPanel,
  VerifyAllButton,
  VerifyButton,
} from '@/components/admin';

const fmtVnDate = (d: Date | null) =>
  d
    ? d.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
    : 'Chưa ghi nhận';

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const { section } = await params;
  const sp = await searchParams;
  const str = (key: string) => {
    const v = sp[key];
    return typeof v === 'string' ? v.trim() : '';
  };

  if (section === 'users') {
    const now = new Date();
    const vnOffset = 7 * 3600 * 1000;
    const vnNow = new Date(now.getTime() + vnOffset);
    vnNow.setUTCHours(0, 0, 0, 0);
    const startOfToday = new Date(vnNow.getTime() - vnOffset);

    const [
      users,
      recentVisits,
      totalVisits,
      todayVisits,
      guestVisits,
      uniqueAll,
      uniqueGuests,
    ] = await Promise.all([
      db.user.findMany({
        select: {
          id: true,
          name: true,
          username: true,
          role: true,
          createdAt: true,
          lastLoginAt: true,
          sessions: {
            where: { expires: { gt: now } },
            select: { id: true },
          },
        },
        orderBy: [{ lastLoginAt: 'desc' }, { createdAt: 'desc' }],
        take: 100,
      }),
      db.siteVisit.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      db.siteVisit.count(),
      db.siteVisit.count({ where: { createdAt: { gte: startOfToday } } }),
      db.siteVisit.count({ where: { userId: null } }),
      db.siteVisit.findMany({
        distinct: ['visitorId'],
        select: { visitorId: true },
      }),
      db.siteVisit.findMany({
        where: { userId: null },
        distinct: ['visitorId'],
        select: { visitorId: true },
      }),
    ]);

    const userMap = new Map(
      users.map((u) => [u.id, u.name || u.username || 'Người dùng']),
    );

    return (
      <div className="admin-stack">
        <div className="admin-kpi-grid">
          <div className="admin-kpi-card is-mint">
            <div className="admin-kpi-body">
              <span>Tổng lượt truy cập</span>
              <strong>{totalVisits.toLocaleString('vi-VN')}</strong>
              <small>Hôm nay: {todayVisits.toLocaleString('vi-VN')} lượt</small>
            </div>
          </div>
          <div className="admin-kpi-card is-sky">
            <div className="admin-kpi-body">
              <span>Người truy cập duy nhất</span>
              <strong>{uniqueAll.length.toLocaleString('vi-VN')}</strong>
              <small>{uniqueGuests.length} khách chưa đăng nhập</small>
            </div>
          </div>
          <div className="admin-kpi-card is-peach">
            <div className="admin-kpi-body">
              <span>Lượt khách vãng lai</span>
              <strong>{guestVisits.toLocaleString('vi-VN')}</strong>
              <small>Chưa đăng nhập tài khoản</small>
            </div>
          </div>
          <div className="admin-kpi-card is-pink">
            <div className="admin-kpi-body">
              <span>Tài khoản đã đăng ký</span>
              <strong>{users.length.toLocaleString('vi-VN')}</strong>
              <small>
                {users.filter((u) => u.sessions.length > 0).length} đang hoạt
                động
              </small>
            </div>
          </div>
        </div>

        <div className="panel admin-table">
          <div className="admin-section-head">
            <div>
              <h1>Danh sách người dùng</h1>
              <p>Tối đa 100 tài khoản, sắp xếp theo lần đăng nhập gần nhất.</p>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Tài khoản</th>
                <th>Quyền</th>
                <th>Trạng thái</th>
                <th>Đăng nhập gần nhất</th>
                <th>Ngày tạo</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="admin-cell-main">
                      <strong>{u.name || 'Chưa đặt tên'}</strong>
                      <small>{u.username ? '@' + u.username : '—'}</small>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`admin-pill ${u.role === 'ADMIN' ? 'is-pink' : 'is-neutral'}`}
                    >
                      {u.role === 'ADMIN' ? 'Quản trị viên' : 'Thành viên'}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`admin-pill ${u.sessions.length > 0 ? 'is-green' : 'is-neutral'}`}
                    >
                      {u.sessions.length > 0
                        ? `Đang online (${u.sessions.length})`
                        : 'Ngoại tuyến'}
                    </span>
                  </td>
                  <td>{fmtVnDate(u.lastLoginAt)}</td>
                  <td>{fmtVnDate(u.createdAt)}</td>
                </tr>
              ))}
              {!users.length && (
                <tr>
                  <td colSpan={5} className="admin-empty-cell">
                    Chưa có tài khoản nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="panel admin-table">
          <div className="admin-section-head">
            <div>
              <h2>50 lượt truy cập gần nhất</h2>
              <p>Ghi nhận cả khách chưa đăng nhập và thành viên.</p>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Trang đã xem</th>
                <th>Người truy cập</th>
                <th>Mã thiết bị</th>
              </tr>
            </thead>
            <tbody>
              {recentVisits.map((v) => (
                <tr key={v.id}>
                  <td>{fmtVnDate(v.createdAt)}</td>
                  <td>
                    <code className="admin-code">{v.path}</code>
                  </td>
                  <td>
                    {v.userId ? (
                      <span className="admin-pill is-pink">
                        {userMap.get(v.userId) || 'Thành viên'}
                      </span>
                    ) : (
                      <span className="admin-pill is-neutral">Khách</span>
                    )}
                  </td>
                  <td>
                    <code className="admin-code">{v.visitorId.slice(0, 8)}…</code>
                  </td>
                </tr>
              ))}
              {!recentVisits.length && (
                <tr>
                  <td colSpan={4} className="admin-empty-cell">
                    Chưa ghi nhận lượt truy cập nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (section === 'import') return <ImportPanel />;

  if (section === 'categories' || section === 'activities') {
    const rows =
      section === 'categories'
        ? await db.category.findMany({ orderBy: { name: 'asc' } })
        : await db.activity.findMany({ orderBy: { name: 'asc' } });
    return <TaxonomyEditor kind={section} rows={rows} />;
  }

  if (section === 'places') {
    const q = str('q');
    const area = str('area');
    const statusFilter = str('status');
    const photoFilter = str('photo');
    const page = Math.max(1, Number(str('page') || '1') || 1);
    const pageSize = 25;

    const where: Prisma.PlaceWhereInput = { status: 'ACTIVE' };
    if (q) {
      where.OR = [
        { name: { contains: q } },
        { address: { contains: q } },
        { area: { contains: q } },
      ];
    }
    if (area) where.area = area;
    if (statusFilter === 'VERIFIED' || statusFilter === 'PENDING') {
      where.verificationStatus = statusFilter;
    }
    if (photoFilter === 'with') where.imageUrl = { not: null };
    if (photoFilter === 'without') where.imageUrl = null;

    const [places, totalFiltered, pendingCount, distinctAreas] =
      await Promise.all([
        db.place.findMany({
          where,
          take: pageSize,
          skip: (page - 1) * pageSize,
          orderBy: { updatedAt: 'desc' },
          select: {
            id: true,
            slug: true,
            name: true,
            address: true,
            area: true,
            imageUrl: true,
            latitude: true,
            longitude: true,
            priceMin: true,
            priceMax: true,
            isIllustrative: true,
            verificationStatus: true,
          },
        }),
        db.place.count({ where }),
        db.place.count({
          where: {
            status: 'ACTIVE',
            isIllustrative: false,
            verificationStatus: { not: 'VERIFIED' },
            sources: { some: {} },
          },
        }),
        db.place.groupBy({
          by: ['area'],
          where: { status: 'ACTIVE' },
          orderBy: { area: 'asc' },
        }),
      ]);

    const pages = Math.max(1, Math.ceil(totalFiltered / pageSize));
    const hasFilters = Boolean(q || area || statusFilter || photoFilter);

    const buildHref = (targetPage: number) => {
      const qs = new URLSearchParams();
      if (q) qs.set('q', q);
      if (area) qs.set('area', area);
      if (statusFilter) qs.set('status', statusFilter);
      if (photoFilter) qs.set('photo', photoFilter);
      if (targetPage > 1) qs.set('page', String(targetPage));
      const s = qs.toString();
      return s ? `/admin/places?${s}` : '/admin/places';
    };

    return (
      <div className="admin-stack">
        <div className="panel">
          <div className="admin-section-head">
            <div>
              <h1>Quản lý địa điểm</h1>
              <p>
                Tìm thấy <strong>{totalFiltered.toLocaleString('vi-VN')}</strong>{' '}
                địa điểm · Trang {page}/{pages}
              </p>
            </div>
            <div className="admin-head-actions">
              {pendingCount > 0 && (
                <VerifyAllButton pendingCount={pendingCount} />
              )}
              <Link className="button button-primary" href="/admin/places/new">
                <Plus size={16} />
                Thêm địa điểm
              </Link>
            </div>
          </div>

          <form
            method="GET"
            action="/admin/places"
            className="admin-filter-bar"
          >
            <div className="admin-search-wrap">
              <Search size={16} />
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Tìm tên quán, đường, địa chỉ..."
                aria-label="Tìm tên hoặc địa chỉ địa điểm"
              />
            </div>

            <select
              name="area"
              defaultValue={area}
              aria-label="Lọc theo khu vực"
            >
              <option value="">Tất cả khu vực ({distinctAreas.length})</option>
              {distinctAreas.map((a) => (
                <option key={a.area} value={a.area}>
                  {a.area}
                </option>
              ))}
            </select>

            <select
              name="status"
              defaultValue={statusFilter}
              aria-label="Lọc theo trạng thái duyệt"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="VERIFIED">Đã xác minh</option>
              <option value="PENDING">Chờ duyệt</option>
            </select>

            <select
              name="photo"
              defaultValue={photoFilter}
              aria-label="Lọc theo hình ảnh"
            >
              <option value="">Tất cả ảnh</option>
              <option value="with">Có ảnh thật</option>
              <option value="without">Chưa có ảnh</option>
            </select>

            <button type="submit" className="button button-primary">
              Lọc
            </button>

            {hasFilters && (
              <Link href="/admin/places" className="button button-outline">
                <RotateCcw size={14} />
                Xóa lọc
              </Link>
            )}
          </form>
        </div>

        <div className="panel admin-table">
          <table>
            <thead>
              <tr>
                <th>Địa điểm</th>
                <th>Khu vực</th>
                <th>Thông tin</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {places.map((p) => {
                const hasCoords = p.latitude !== null && p.longitude !== null;
                return (
                  <tr key={p.id}>
                    <td>
                      <div className="admin-place-cell">
                        <div className="admin-thumb">
                          {p.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.imageUrl} alt="" />
                          ) : (
                            <ImageIcon size={16} />
                          )}
                        </div>
                        <div className="admin-cell-main">
                          <Link
                            href={'/admin/places/' + p.id}
                            className="admin-place-name"
                          >
                            {p.name}
                          </Link>
                          <small className="admin-address-sub">
                            {p.address}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="admin-pill is-neutral">{p.area}</span>
                    </td>
                    <td>
                      <div className="admin-meta-pills">
                        {hasCoords && (
                          <span className="admin-pill is-mint">
                            <MapPin size={11} /> GPS
                          </span>
                        )}
                        {p.priceMin !== null || p.priceMax !== null ? (
                          <span className="admin-pill is-sky">
                            {p.priceMin === 0 && p.priceMax === 0
                              ? 'Miễn phí'
                              : `${Math.round((p.priceMin ?? p.priceMax ?? 0) / 1000)}k`}
                          </span>
                        ) : (
                          <span className="admin-pill is-neutral">
                            Chưa có giá
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`admin-pill ${
                          p.verificationStatus === 'VERIFIED'
                            ? 'is-green'
                            : 'is-amber'
                        }`}
                      >
                        {p.verificationStatus === 'VERIFIED'
                          ? 'Đã duyệt'
                          : 'Chờ duyệt'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <Link
                          href={`/places/${p.slug}`}
                          target="_blank"
                          className="button button-outline admin-btn-xs"
                          title="Xem trang công khai"
                        >
                          <ExternalLink size={13} />
                        </Link>
                        <Link
                          href={'/admin/places/' + p.id}
                          className="button button-outline admin-btn-xs"
                        >
                          <Pencil size={13} />
                          Sửa
                        </Link>
                        {!p.isIllustrative && (
                          <VerifyButton
                            id={p.id}
                            verified={p.verificationStatus === 'VERIFIED'}
                          />
                        )}
                        <DeletePlaceButton id={p.id} name={p.name} />
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!places.length && (
                <tr>
                  <td colSpan={5} className="admin-empty-cell">
                    Không tìm thấy địa điểm nào khớp bộ lọc.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div style={{ marginTop: 20 }}>
            <Pagination page={page} pages={pages} hrefForPage={buildHref} />
          </div>
        </div>
      </div>
    );
  }

  if (section === 'audit-logs') {
    const rows = await db.auditLog.findMany({
      take: 100,
      orderBy: { createdAt: 'desc' },
    });
    return (
      <div className="panel admin-table">
        <div className="admin-section-head">
          <div>
            <h1>Nhật ký quản trị</h1>
            <p>100 thao tác gần nhất của quản trị viên trên hệ thống.</p>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Thời gian</th>
              <th>Hành động</th>
              <th>Đối tượng</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{fmtVnDate(r.createdAt)}</td>
                <td>
                  <span className="admin-pill is-sky">{r.action}</span>
                </td>
                <td>
                  <code className="admin-code">{r.entityId}</code>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={3} className="admin-empty-cell">
                  Chưa có thao tác quản trị nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }

  if (section === 'reviews') {
    const rows = await db.review.findMany({
      include: { place: { select: { name: true, slug: true } } },
      take: 100,
      orderBy: { updatedAt: 'desc' },
    });
    return (
      <div className="panel">
        <div className="admin-section-head">
          <div>
            <h1>Kiểm duyệt đánh giá</h1>
            <p>
              Ẩn hoặc khôi phục nhận xét; điểm trung bình sẽ tự động cập nhật.
            </p>
          </div>
        </div>
        <div className="admin-card-list">
          {rows.map((r) => (
            <article className="admin-item-card" key={r.id}>
              <div className="admin-item-card-head">
                <div>
                  <strong>{r.place.name}</strong>
                  <span className="admin-pill is-peach" style={{ marginLeft: 8 }}>
                    {r.rating}/5 ★
                  </span>
                </div>
                <span
                  className={`admin-pill ${r.published ? 'is-green' : 'is-amber'}`}
                >
                  {r.published ? 'Đang hiển thị' : 'Đang ẩn'}
                </span>
              </div>
              <p className="admin-item-meta">
                Bởi {r.authorName} · {fmtVnDate(r.updatedAt)}
              </p>
              <p className="review-content">{r.content}</p>
              <div style={{ marginTop: 10 }}>
                <ModerateReview id={r.id} published={r.published} />
              </div>
            </article>
          ))}
          {!rows.length && (
            <p className="admin-empty-cell">Chưa có đánh giá nào.</p>
          )}
        </div>
      </div>
    );
  }

  if (section === 'reports') {
    const rows = await db.placeReport.findMany({
      include: { place: true },
      take: 100,
      orderBy: { createdAt: 'desc' },
    });
    return (
      <div className="panel">
        <div className="admin-section-head">
          <div>
            <h1>Báo cáo sai sót dữ liệu</h1>
            <p>Các góp ý từ người dùng về địa chỉ, giờ mở cửa hoặc tình trạng quán.</p>
          </div>
        </div>
        <div className="admin-card-list">
          {rows.map((r) => (
            <article className="admin-item-card" key={r.id}>
              <div className="admin-item-card-head">
                <strong>{r.place.name}</strong>
                <Link
                  href={`/admin/places/${r.place.id}`}
                  className="button button-outline admin-btn-xs"
                >
                  <Pencil size={13} />
                  Sửa địa điểm
                </Link>
              </div>
              <p className="admin-item-meta">
                {r.place.area} · {fmtVnDate(r.createdAt)}
              </p>
              <p style={{ marginTop: 6 }}>{r.reason}</p>
            </article>
          ))}
          {!rows.length && (
            <p className="admin-empty-cell">
              Tuyệt vời! Chưa có báo cáo lỗi nào cần xử lý.
            </p>
          )}
        </div>
      </div>
    );
  }

  notFound();
}
