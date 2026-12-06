import Link from 'next/link';
import { db } from '@/lib/prisma';
import { ActivityIcon } from '@/components/activity-icon';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Ý tưởng hẹn hò' };
export default async function Page() {
  const categories = await db.category.findMany({
    include: { activities: true },
    orderBy: { name: 'asc' },
  });
  return (
    <div className="page-shell content-page">
      <div className="page-title">
        <span className="pill">Làm điều gì đó cùng nhau</span>
        <h1 className="single-line-title">Một cuộc hẹn không chỉ là đi ăn.</h1>
        <p>Chọn một hoạt động, rồi tìm nơi phù hợp với bạn.</p>
      </div>
      <div className="activity-list">
        {categories.map((c) => (
          <section className={'panel art-' + c.color} key={c.id}>
            <h2>{c.name}</h2>
            {c.activities.map((a) => (
              <Link key={a.id} href={'/activities/' + a.slug}>
                <ActivityIcon name={a.name} categorySlug={c.slug} />
                {a.name}
              </Link>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
