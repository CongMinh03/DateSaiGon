import Link from 'next/link';
import { db } from '@/lib/prisma';
import { publicPlace } from '@/server/catalog';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Bộ sưu tập hẹn hò' };
export default async function Page() {
  const rows = await db.collection.findMany({
    where: { places: { some: { place: publicPlace() } } },
    take: 30,
  });
  return (
    <div className="page-shell content-page">
      <div className="page-title">
        <h1>Một chủ đề, nhiều cuộc hẹn.</h1>
        <p>Những bộ sưu tập địa điểm dành cho thời gian của hai đứa.</p>
      </div>
      <div className="activity-list">
        {rows.map((c) => (
          <Link
            key={c.id}
            href={'/collections/' + c.slug}
            className="panel art-lavender"
          >
            <h2>{c.name}</h2>
            <p>{c.description}</p>
          </Link>
        ))}
        {!rows.length && (
          <div className="empty">
            <h3>Chưa có bộ sưu tập được xuất bản</h3>
            <p>
              Địa điểm cần được xác minh trước khi xuất hiện trong bộ sưu tập.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
