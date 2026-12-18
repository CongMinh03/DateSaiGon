import { availableCategories as categories } from '@/lib/static-data';
import Link from 'next/link';

import Image from 'next/image';

export const metadata = { title: 'Ý tưởng hẹn hò' };
export default async function Page() {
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
              <Link key={a.id} href={'/explore?activity=' + a.slug}>
                <Image
                  src={`/illustrations/dates/${a.slug}.svg`}
                  unoptimized
                  alt=""
                  width={64}
                  height={40}
                />
                {a.name}
              </Link>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
