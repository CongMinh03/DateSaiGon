import { ModerateReview } from '@/components/moderate-review';
import Link from 'next/link';
import { TaxonomyEditor } from '@/components/taxonomy-editor';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { ImportPanel, VerifyButton } from '@/components/admin';
export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  await requireAdmin();
  const { section } = await params;
  if (section === 'import') return <ImportPanel />;
  if (section === 'categories' || section === 'activities') {
    const rows =
      section === 'categories'
        ? await db.category.findMany()
        : await db.activity.findMany();
    return <TaxonomyEditor kind={section} rows={rows} />;
  }
  if (section === 'places') {
    const places = await db.place.findMany({
      take: 50,
      orderBy: { updatedAt: 'desc' },
    });
    return (
      <div className="panel admin-table">
        <h1>Địa điểm</h1>
        <Link className="button button-primary" href="/admin/places/new">
          Thêm địa điểm
        </Link>
        <p>50 bản ghi cập nhật gần nhất. API hỗ trợ phân trang.</p>
        <table>
          <thead>
            <tr>
              <th>Tên</th>
              <th>Khu vực</th>
              <th>Trạng thái</th>
              <th>Kiểm duyệt</th>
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
