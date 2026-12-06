import Link from 'next/link';
import {
  Heart,
  Sparkles,
  Gift,
  Coffee,
  Palette,
  Camera,
  Trees,
  Utensils,
  Ticket,
  MapPin,
  Check,
} from 'lucide-react';
import { Mascot } from '@/components/mascot';
import { QuickFilter } from '@/components/quick-filter';
import { PlaceCard } from '@/components/place-card';
import { homeData } from '@/server/catalog';
export const dynamic = 'force-dynamic';
const icons: Record<string, typeof Coffee> = {
  cafe: Coffee,
  workshop: Palette,
  'chup-anh': Camera,
  'ngoai-troi': Trees,
  'an-uong': Utensils,
  'giai-tri': Ticket,
};
export default async function Home() {
  const data = await homeData();
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="pill">
            <span className="tiny-heart">♥</span> Dành cho hai đứa, ở Sài Gòn
          </span>
          <h1>
            Hôm nay hai đứa
            <br />
            mình <span>đi đâu?</span>
            <svg viewBox="0 0 220 14" aria-hidden="true">
              <path d="M3 10Q110-3 217 8" />
            </svg>
          </h1>
          <p>
            Đừng để buổi hẹn chỉ là “ăn gì cũng được”.
            <br />
            Cùng tụi mình tìm một nơi mới, thử một điều hay
            <br className="desktop-only" /> và gom thêm những kỷ niệm của hai
            đứa.
          </p>
          <div className="hero-buttons">
            <Link href="/random" className="button button-primary">
              <Gift size={20} />
              Mở hộp tình yêu
            </Link>
            <Link href="/explore" className="button button-outline">
              Khám phá địa điểm
            </Link>
          </div>
          <div className="hero-footnote">
            <span className="mini-avatars">
              ♡<span>♡</span>
            </span>
            Một buổi hẹn nhỏ, một niềm vui to <Heart size={14} />
          </div>
        </div>
        <div className="hero-visual">
          <span className="floating-note note-top">
            <Sparkles size={15} /> Hẹn hò, thêm chút bất ngờ!
          </span>
          <Mascot />
          <span className="floating-note note-bottom">
            <Heart size={15} fill="currentColor" /> Đi đâu cũng được, miễn là
            cùng nhau.
          </span>
        </div>
      </section>
      <div className="page-shell">
        <QuickFilter areas={data.areas} />
        {!data.available && (
          <div className="notice">
            Kho địa điểm chưa kết nối. Hãy khởi động MySQL và chạy
            migration/seed theo README.
          </div>
        )}
        {data.demo && (
          <div className="demo-note">
            <Check size={14} /> Không gian thử nghiệm · Địa điểm, giá và địa chỉ
            minh họa, không dùng để đặt chuyến đi.
          </div>
        )}
        <section className="section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">MỖI TÂM TRẠNG, MỘT CUỘC HẸN</span>
              <h2>
                Hôm nay mình thích gì nhỉ? <span>✧</span>
              </h2>
              <p>Một chút quen thuộc hay một trải nghiệm hoàn toàn mới?</p>
            </div>
            <Link href="/activities" className="text-link">
              Tất cả hoạt động
            </Link>
          </div>
          <div className="category-grid">
            {data.categories.slice(0, 6).map((c) => {
              const Icon = icons[c.slug] || Heart;
              return (
                <Link
                  className={'category-card art-' + c.color}
                  href={'/explore?category=' + c.slug}
                  key={c.id}
                >
                  <span className="category-icon">
                    <Icon size={33} strokeWidth={1.6} />
                  </span>
                  <h3>{c.name}</h3>
                  <span>{c._count.activities} ý tưởng hẹn hò</span>
                </Link>
              );
            })}
          </div>
        </section>
        <section className="surprise-strip">
          <div className="strip-icon">
            <Gift size={37} />
          </div>
          <div>
            <span className="eyebrow">ĐỂ VŨ TRỤ CHỌN GIÚP</span>
            <h2>Không cần nghĩ nhiều, cứ yêu thôi.</h2>
            <p>Mở một hộp quà. Nhận một hoạt động. Bắt đầu một kỷ niệm.</p>
          </div>
          <Link href="/random" className="button button-dark">
            <Sparkles size={17} />
            Thử vận may nào
          </Link>
          <span className="strip-star">✳</span>
        </section>
        <section className="section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">THÊM VÀO DANH SÁCH “MÌNH CÙNG ĐI”</span>
              <h2>
                Những góc hẹn đáng yêu <Heart size={25} />
              </h2>
              <p>
                {data.demo
                  ? 'Khám phá cách các thẻ địa điểm hoạt động với dữ liệu minh họa.'
                  : 'Địa điểm đã xác minh, sẵn sàng cho một cuộc hẹn mới.'}
              </p>
            </div>
            <Link href="/explore" className="text-link">
              Khám phá tất cả
            </Link>
          </div>
          <div className="place-grid">
            {data.places.slice(0, 3).map((p) => (
              <PlaceCard key={p.id} place={p} />
            ))}
          </div>
          {!data.places.length && (
            <div className="empty">
              <MapPin />
              <h3>Những góc hẹn đang được chuẩn bị</h3>
              <p>
                Địa điểm sẽ xuất hiện sau khi được kiểm tra nguồn và xác minh.
              </p>
            </div>
          )}
        </section>
        <section className="community-banner">
          <div>
            <span className="eyebrow">
              TRẢI NGHIỆM CỦA BẠN, GỢI Ý CHO MỌI NGƯỜI
            </span>
            <h2>Đi rồi, kể tụi mình nghe nhé.</h2>
            <p>
              Một lời nhận xét chân thành giúp cuộc hẹn tiếp theo dễ chọn hơn.
              <br />
              Chấm sao và chia sẻ cảm nhận tại địa điểm bạn đã ghé.
            </p>
            <Link href="/reviews" className="button button-outline">
              Khám phá góc đánh giá
            </Link>
          </div>
          <div className="review-invitation" aria-hidden="true">
            <span>♡</span>
            <strong>Chuyện của những cuộc hẹn</strong>
            <small>Không tạo đánh giá giả. Không tự thêm lượt sao.</small>
          </div>
        </section>
      </div>
    </>
  );
}
