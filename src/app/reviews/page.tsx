import Link from 'next/link';
import { Star, MessageCircle } from 'lucide-react';
import { db } from '@/lib/prisma';
import { publicPlace } from '@/server/catalog';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Góc đánh giá' };
export default async function Page() {
  const reviews = await db.review.findMany({
    where: { published: true, place: publicPlace() },
    select: {
      id: true,
      authorName: true,
      rating: true,
      content: true,
      updatedAt: true,
      place: { select: { name: true, slug: true, isIllustrative: true } },
    },
    orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
    take: 12,
  });
  return (
    <div className="page-shell content-page">
      <div className="page-title">
        <span className="pill">Chuyện kể từ những cuộc hẹn</span>
        <h1>Đi rồi, kể tụi mình nghe.</h1>
        <p>
          Nhận xét mới từ cộng đồng. Mở trang địa điểm để theo dõi đánh giá trực
          tiếp.
        </p>
      </div>
      <div className="review-feed">
        {reviews.map((r) => (
          <article className="review-card" key={r.id}>
            <div className="review-author">
              <span className="review-avatar">
                {r.authorName.charAt(0).toUpperCase()}
              </span>
              <div>
                <h3>{r.authorName}</h3>
                <time dateTime={r.updatedAt.toISOString()}>
                  {r.updatedAt.toLocaleDateString('vi-VN', {
                    timeZone: 'Asia/Ho_Chi_Minh',
                  })}
                </time>
              </div>
              <span className="review-stars">
                <Star size={16} fill="currentColor" />
                {r.rating}/5
              </span>
            </div>
            <Link
              className="text-link"
              href={'/places/' + r.place.slug + '#reviews'}
            >
              {r.place.name}
            </Link>
            {r.place.isIllustrative && (
              <span className="pill">Địa điểm minh họa</span>
            )}
            <p className="review-content">{r.content}</p>
          </article>
        ))}
      </div>
      {!reviews.length && (
        <div className="empty">
          <MessageCircle />
          <h3>Chưa có chia sẻ nào, bạn mở lời nhé?</h3>
          <p>Chọn một địa điểm đã ghé và kể lại cảm nhận thật của bạn.</p>
          <Link
            href="/explore"
            className="button button-primary"
            style={{ marginTop: 20 }}
          >
            Tìm địa điểm để đánh giá
          </Link>
        </div>
      )}
    </div>
  );
}
