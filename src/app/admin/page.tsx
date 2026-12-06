import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/prisma';

export default async function Page() {
  await requireAdmin();
  const now = new Date();
  const [
    totalPlaces,
    verifiedPlaces,
    pendingPlaces,
    activities,
    totalUsers,
    activeSessions,
    totalVisits,
    guestVisits,
    uniqueVisitors,
  ] = await Promise.all([
    db.place.count(),
    db.place.count({
      where: { verificationStatus: 'VERIFIED', isIllustrative: false },
    }),
    db.place.count({ where: { verificationStatus: 'PENDING' } }),
    db.activity.count(),
    db.user.count(),
    db.session.count({ where: { expires: { gt: now } } }),
    db.siteVisit.count(),
    db.siteVisit.count({ where: { userId: null } }),
    db.siteVisit.findMany({
      distinct: ['visitorId'],
      select: { visitorId: true },
    }),
  ]);

  return (
    <>
      <h1>Tổng quan quản trị Hẹn Đâu Đây?</h1>
      <p>Theo dõi lượng truy cập, người đăng nhập và kho dữ liệu địa điểm.</p>
      <div className="activity-list" style={{ marginTop: 25 }}>
        {[
          ['Tổng lượt truy cập (kể cả khách)', totalVisits],
          ['Khách duy nhất vào web', uniqueVisitors.length],
          ['Lượt khách chưa đăng nhập', guestVisits],
          ['Tài khoản đã đăng ký', totalUsers],
          ['Phiên đang đăng nhập', activeSessions],
          ['Địa điểm', totalPlaces],
          ['Đã xác minh (thật)', verifiedPlaces],
          ['Chờ duyệt', pendingPlaces],
          ['Hoạt động', activities],
        ].map(([label, count]) => (
          <div className="panel" key={String(label)}>
            <p>{label}</p>
            <h2>{count}</h2>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 24 }}>
        <Link href="/admin/users" className="button button-primary">
          Xem danh sách người đăng nhập & lượt truy cập
        </Link>
      </div>
    </>
  );
}
