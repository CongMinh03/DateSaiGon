import Link from 'next/link';
import {
  MapPin,
  Users,
  Eye,
  CheckCircle2,
  Plus,
  Upload,
  Flag,
  Pencil,
  ArrowRight,
  Image as ImageIcon,
} from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/prisma';

export default async function Page() {
  await requireAdmin();
  const now = new Date();
  const [
    totalPlaces,
    verifiedPlaces,
    pendingPlaces,
    withPhotoPlaces,
    totalUsers,
    activeSessions,
    totalVisits,
    uniqueVisitors,
    totalReports,
    districtGroups,
    recentPlaces,
  ] = await Promise.all([
    db.place.count({ where: { status: 'ACTIVE' } }),
    db.place.count({
      where: {
        status: 'ACTIVE',
        verificationStatus: 'VERIFIED',
        isIllustrative: false,
      },
    }),
    db.place.count({
      where: { status: 'ACTIVE', verificationStatus: 'PENDING' },
    }),
    db.place.count({
      where: { status: 'ACTIVE', imageUrl: { not: null } },
    }),
    db.user.count(),
    db.session.count({ where: { expires: { gt: now } } }),
    db.siteVisit.count(),
    db.siteVisit.findMany({
      distinct: ['visitorId'],
      select: { visitorId: true },
    }),
    db.placeReport.count(),
    db.place.groupBy({
      by: ['area'],
      where: { status: 'ACTIVE' },
      _count: { _all: true },
      orderBy: { _count: { area: 'desc' } },
      take: 8,
    }),
    db.place.findMany({
      where: { status: 'ACTIVE' },
      orderBy: { updatedAt: 'desc' },
      take: 6,
      select: {
        id: true,
        slug: true,
        name: true,
        area: true,
        imageUrl: true,
        verificationStatus: true,
        updatedAt: true,
      },
    }),
  ]);

  const maxDistrictCount = districtGroups[0]?._count._all || 1;

  return (
    <div className="admin-stack">
      <section className="panel admin-hero">
        <div>
          <span className="admin-eyebrow">Bảng điều khiển</span>
          <h1>Chào mừng trở lại trang quản trị</h1>
          <p>
            Quản lý nhanh kho địa điểm TP.HCM, theo dõi lượt truy cập và kiểm
            duyệt nội dung chỉ trong vài cú bấm.
          </p>
        </div>
        <div className="admin-hero-actions">
          <Link href="/admin/places/new" className="button button-primary">
            <Plus size={16} />
            Thêm địa điểm
          </Link>
          <Link href="/admin/places" className="button button-outline">
            <MapPin size={16} />
            Tìm & sửa địa điểm
          </Link>
          <Link href="/admin/import" className="button button-outline">
            <Upload size={16} />
            Import CSV/JSON
          </Link>
        </div>
      </section>

      <section className="admin-kpi-grid" aria-label="Thống kê nhanh">
        <Link href="/admin/places" className="admin-kpi-card is-pink">
          <div className="admin-kpi-icon">
            <MapPin size={20} />
          </div>
          <div className="admin-kpi-body">
            <span>Tổng địa điểm</span>
            <strong>{totalPlaces.toLocaleString('vi-VN')}</strong>
            <small>
              {verifiedPlaces.toLocaleString('vi-VN')} đã xác minh ·{' '}
              {withPhotoPlaces.toLocaleString('vi-VN')} có ảnh thật
            </small>
          </div>
        </Link>

        <Link href="/admin/users" className="admin-kpi-card is-mint">
          <div className="admin-kpi-icon">
            <Eye size={20} />
          </div>
          <div className="admin-kpi-body">
            <span>Lượt truy cập web</span>
            <strong>{totalVisits.toLocaleString('vi-VN')}</strong>
            <small>
              {uniqueVisitors.length.toLocaleString('vi-VN')} khách duy nhất
            </small>
          </div>
        </Link>

        <Link href="/admin/users" className="admin-kpi-card is-sky">
          <div className="admin-kpi-icon">
            <Users size={20} />
          </div>
          <div className="admin-kpi-body">
            <span>Tài khoản thành viên</span>
            <strong>{totalUsers.toLocaleString('vi-VN')}</strong>
            <small>{activeSessions} phiên đang hoạt động</small>
          </div>
        </Link>

        <Link
          href={pendingPlaces > 0 ? '/admin/places?status=PENDING' : '/admin/reports'}
          className="admin-kpi-card is-peach"
        >
          <div className="admin-kpi-icon">
            {pendingPlaces > 0 ? <CheckCircle2 size={20} /> : <Flag size={20} />}
          </div>
          <div className="admin-kpi-body">
            <span>Cần xử lý</span>
            <strong>{(pendingPlaces + totalReports).toLocaleString('vi-VN')}</strong>
            <small>
              {pendingPlaces} địa điểm chờ duyệt · {totalReports} báo cáo
            </small>
          </div>
        </Link>
      </section>

      <div className="admin-overview-grid">
        <section className="panel">
          <div className="admin-section-head">
            <div>
              <h2>Phân bố theo quận nổi bật</h2>
              <p>Bấm vào từng quận để lọc nhanh danh sách địa điểm.</p>
            </div>
            <Link href="/admin/places" className="admin-text-link">
              Xem tất cả <ArrowRight size={14} />
            </Link>
          </div>
          <div className="admin-bar-list">
            {districtGroups.map((g) => {
              const pct = Math.max(
                8,
                Math.round((g._count._all / maxDistrictCount) * 100),
              );
              return (
                <Link
                  key={g.area}
                  href={`/admin/places?area=${encodeURIComponent(g.area)}`}
                  className="admin-bar-row"
                >
                  <div className="admin-bar-meta">
                    <span>{g.area}</span>
                    <strong>{g._count._all}</strong>
                  </div>
                  <div className="admin-bar-track">
                    <div
                      className="admin-bar-fill"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="panel">
          <div className="admin-section-head">
            <div>
              <h2>Mới cập nhật gần đây</h2>
              <p>Bấm nút Sửa để chỉnh thông tin, giá hoặc ảnh ngay.</p>
            </div>
            <Link href="/admin/places" className="admin-text-link">
              Quản lý <ArrowRight size={14} />
            </Link>
          </div>
          <div className="admin-recent-list">
            {recentPlaces.map((p) => (
              <div key={p.id} className="admin-recent-item">
                <div className="admin-thumb">
                  {p.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.imageUrl} alt="" />
                  ) : (
                    <ImageIcon size={16} />
                  )}
                </div>
                <div className="admin-recent-info">
                  <strong>{p.name}</strong>
                  <span>{p.area}</span>
                </div>
                <Link
                  href={`/admin/places/${p.id}`}
                  className="button button-outline admin-btn-xs"
                >
                  <Pencil size={13} />
                  Sửa
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
