import { ModerateReview } from '@/components/moderate-review';
import Link from 'next/link';
import { TaxonomyEditor } from '@/components/taxonomy-editor';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import {
  DeletePlaceButton,
  ImportPanel,
  VerifyAllButton,
  VerifyButton,
} from '@/components/admin';
export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  await requireAdmin();
  const { section } = await params;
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

    const fmtDate = (d: Date | null) =>
      d
        ? d.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
        : 'Chưa ghi nhận';

    return (
      <div style={{ display: 'grid', gap: 24 }}>
        <div className="activity-list">
          {[
            ['Tổng lượt truy cập', totalVisits],
            ['Truy cập hôm nay', todayVisits],
            ['Người truy cập duy nhất', uniqueAll.length],
            ['Khách chưa đăng nhập (duy nhất)', uniqueGuests.length],
            ['Lượt khách chưa đăng nhập', guestVisits],
            ['Tổng tài khoản', users.length],
          ].map(([label, count]) => (
            <div className="panel" key={String(label)}>
              <p>{label}</p>
              <h2>{count}</h2>
            </div>
          ))}
        </div>

        <div className="panel admin-table">
          <h1>Danh sách người dùng & người đã đăng nhập</h1>
          <p>
            Hiển thị tối đa 100 tài khoản, sắp xếp theo lần đăng nhập gần nhất.
          </p>
          <table>
            <thead>
              <tr>
                <th>Tên hiển thị</th>
                <th>Tên đăng nhập</th>
                <th>Quyền</th>
                <th>Trạng thái</th>
                <th>Đăng nhập gần nhất</th>
                <th>Ngày tạo</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name || '—'}</td>
                  <td>{u.username ? '@' + u.username : '—'}</td>
                  <td>{u.role}</td>
                  <td>
                    {u.sessions.length > 0
                      ? `Đang đăng nhập (${u.sessions.length} phiên)`
                      : 'Chưa hoạt động'}
                  </td>
                  <td>{fmtDate(u.lastLoginAt)}</td>
                  <td>{fmtDate(u.createdAt)}</td>
                </tr>
              ))}
              {!users.length && (
                <tr>
                  <td colSpan={6}>Chưa có tài khoản nào.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="panel admin-table">
          <h2>50 lượt truy cập gần nhất (kể cả chưa đăng nhập)</h2>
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
                  <td>{fmtDate(v.createdAt)}</td>
                  <td>{v.path}</td>
                  <td>
                    {v.userId
                      ? userMap.get(v.userId) || 'Tài khoản đã đăng nhập'
                      : 'Khách (chưa đăng nhập)'}
                  </td>
                  <td>{v.visitorId.slice(0, 8)}…</td>
                </tr>
              ))}
              {!recentVisits.length && (
                <tr>
                  <td colSpan={4}>Chưa ghi nhận lượt truy cập nào.</td>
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
        ? await db.category.findMany()
        : await db.activity.findMany();
    return <TaxonomyEditor kind={section} rows={rows} />;
  }
  if (section === 'places') {
    const [places, pendingCount] = await Promise.all([
      db.place.findMany({
        where: { status: 'ACTIVE' },
        take: 100,
        orderBy: { updatedAt: 'desc' },
      }),
      db.place.count({
        where: {
          isIllustrative: false,
          verificationStatus: { not: 'VERIFIED' },
          sources: { some: {} },
        },
      }),
    ]);
    return (
      <div className="panel admin-table">
        <h1>Địa điểm</h1>
        <div className="button-row" style={{ justifyContent: 'flex-start' }}>
          <Link className="button button-primary" href="/admin/places/new">
            Thêm địa điểm
          </Link>
          <VerifyAllButton pendingCount={pendingCount} />
        </div>
        <p>100 bản ghi cập nhật gần nhất. API hỗ trợ phân trang.</p>
        <table>
          <thead>
            <tr>
              <th>Tên</th>
              <th>Khu vực</th>
              <th>Trạng thái</th>
              <th>Kiểm duyệt</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {places.map((p) => (
              <tr key={p.id}>
                <td>
                  <Link href={'/admin/places/' + p.id}>{p.name}</Link>
                  {p.isIllustrative ? ' (minh họa)' : ''}
                </td>
                <td>{p.area}</td>
                <td>{p.verificationStatus}</td>
                <td>
                  {!p.isIllustrative && (
                    <VerifyButton
                      id={p.id}
                      verified={p.verificationStatus === 'VERIFIED'}
                    />
                  )}
                </td>
                <td>
                  <DeletePlaceButton id={p.id} name={p.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (section === 'audit-logs') {
    const rows = await db.auditLog.findMany({
      take: 100,
      orderBy: { createdAt: 'desc' },
    });
    return (
      <div className="panel">
        <h1>Nhật ký quản trị</h1>
        {rows.map((r) => (
          <p key={r.id}>
            {r.createdAt.toISOString()} · {r.action} · {r.entityId}
          </p>
        ))}
        {!rows.length && <p>Chưa có thao tác quản trị.</p>}
      </div>
    );
  }
  if (section === 'reviews') {
    const rows = await db.review.findMany({
      include: { place: { select: { name: true } } },
      take: 100,
      orderBy: { updatedAt: 'desc' },
    });
    return (
      <div className="panel">
        <h1>Kiểm duyệt đánh giá</h1>
        <p>
          Ẩn hoặc khôi phục nhận xét; điểm trung bình sẽ được cập nhật trực
          tiếp.
        </p>
        {rows.map((r) => (
          <article className="review-card" key={r.id}>
            <h3>
              {r.place.name} · {r.rating}/5
            </h3>
            <p>
              {r.authorName} · {r.published ? 'Công khai' : 'Đang ẩn'}
            </p>
            <p className="review-content">{r.content}</p>
            <ModerateReview id={r.id} published={r.published} />
          </article>
        ))}
        {!rows.length && <p>Chưa có đánh giá nào.</p>}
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
        <h1>Báo cáo dữ liệu</h1>
        {rows.map((r) => (
          <section key={r.id}>
            <h3>{r.place.name}</h3>
            <p>{r.reason}</p>
          </section>
        ))}
        {!rows.length && <p>Chưa có báo cáo.</p>}
      </div>
    );
  }
  notFound();
}
