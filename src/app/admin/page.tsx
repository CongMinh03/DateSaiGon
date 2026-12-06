import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/prisma';
export default async function Page() {
  await requireAdmin();
  const [total, verified, pending, activities] = await Promise.all([
    db.place.count(),
    db.place.count({
      where: { verificationStatus: 'VERIFIED', isIllustrative: false },
    }),
    db.place.count({ where: { verificationStatus: 'PENDING' } }),
    db.activity.count(),
  ]);
  return (
    <>
      <h1>Kho dữ liệu Hẹn Đâu Đây?</h1>
      <p>Kiểm tra nguồn trước khi đưa địa điểm vào gợi ý.</p>
      <div className="activity-list" style={{ marginTop: 25 }}>
        {[
          ['Địa điểm', total],
          ['Đã xác minh (thật)', verified],
          ['Chờ duyệt', pending],
          ['Hoạt động', activities],
        ].map(([label, count]) => (
          <div className="panel" key={label}>
            <p>{label}</p>
            <h2>{count}</h2>
          </div>
        ))}
      </div>
    </>
  );
}
