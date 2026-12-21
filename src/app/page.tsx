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
  ArrowUpRight,
  Moon,
  ShoppingBag,
  BedDouble,
  Dumbbell,
  Flower2,
  Landmark,
} from 'lucide-react';
import { Mascot } from '@/components/mascot';
import { QuickFilter } from '@/components/quick-filter';
import { PlaceCard } from '@/components/place-card';
import { homeData } from '@/lib/static-data';

export const metadata = {
  alternates: { canonical: '/' },
  description:
    'Tìm quán ăn, cà phê và hoạt động hẹn hò ở TP.HCM theo khu vực và ngân sách. Thử bốc địa điểm hoặc cùng nhau vuốt chọn một kèo.',
};

const icons: Record<string, typeof Coffee> = {
  cafe: Coffee,
  'ca-phe-tra-sua': Coffee,
  workshop: Palette,
  'workshop-diy': Palette,
  'chup-anh': Camera,
  'ngoai-troi': Trees,
  'an-uong': Utensils,
  'giai-tri': Ticket,
  'chill-ve-dem': Moon,
  'mua-sam': ShoppingBag,
  staycation: BedDouble,
  'the-thao': Dumbbell,
  'thu-gian-lam-dep': Flower2,
  'van-hoa-nghe-thuat': Landmark,
};
export default async function Home() {
  const data = await homeData();
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="pill">
            <span className="tiny-heart">♥</span> Rủ ai cũng vui, ở Sài Gòn
          </span>
          <h1>
            Không biết đi đâu?
            <br />
            <span>Để tụi mình chọn giùm.</span>
            <svg viewBox="0 0 220 14" aria-hidden="true">
              <path d="M3 10Q110-3 217 8" />
            </svg>
          </h1>
          <p>
            Ăn gì, uống gì, chơi gì? Chọn khu vực, đặt ngân sách, rồi bốc một
            chỗ để đi cùng người thương hoặc hội bạn.
          </p>
          <div className="hero-buttons">
            <Link href="/random" className="button button-primary">
              <Gift size={20} />
              Bốc đại một chỗ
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
          <div className="hero-aura" aria-hidden="true" />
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
        <section className="section">
          <div className="section-heading">
            <div>
              <h2>Chọn chỗ cũng vui mà!</h2>
              <p>
                Đi một mình, đi hai người hay kéo cả hội — chọn kiểu bạn thích.
              </p>
            </div>
          </div>
          <div className="discovery-games">
            {[
              [
                'box',
                'pastel-rose',
                '🎁',
                'Bốc đại một chỗ',
                'Chọn bộ lọc rồi mở hộp gợi ý bất ngờ.',
              ],
              [
                'trio',
                'pastel-lavender',
                '🎴',
                'Bốc 3 chọn 1',
                'Cùng gạch bớt lựa chọn để chốt kèo.',
              ],
              [
                'match',
                'pastel-peach',
                '💖',
                'Vuốt để chốt',
                'Hai người chọn gu, tìm hoạt động cùng thích.',
              ],
            ].map(([mode, pastel, icon, title, description]) => (
              <Link
                className={'game-card ' + pastel}
                key={mode}
                href={'/random?mode=' + mode}
              >
                <span className="game-card-icon" aria-hidden="true">
                  {icon}
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
                <strong className="game-card-cta">Chơi ngay →</strong>
              </Link>
            ))}
          </div>
        </section>
        {!data.available && (
          <div className="notice">
            Chưa tải được địa điểm. Bạn thử tải lại trang sau một chút nhé.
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
              <span className="eyebrow">THÊM VÀO DANH SÁCH “MÌNH CÙNG ĐI”</span>
              <h2>
                Những góc hẹn đáng yêu <Heart size={25} />
              </h2>
              <p>
                {data.demo
                  ? 'Khám phá cách các thẻ địa điểm hoạt động với dữ liệu minh họa.'
                  : 'Từ một góc cà phê đến chuyến dạo sông Sài Gòn.'}
              </p>
            </div>
            <Link href="/explore" className="text-link">
              Khám phá tất cả
            </Link>
          </div>
          <div className="place-grid">
            {data.places.slice(0, 6).map((p) => (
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
            {data.categories
              .filter((c) => c.slug !== 'cafe' && c.slug !== 'van-hoa')
              .slice(0, 12)
              .map((c) => {
                const Icon = icons[c.slug] || Heart;
                return (
                  <Link
                    key={c.id}
                    className={
                      'category-card art-' + c.color + ' category-' + c.slug
                    }
                    href={'/explore?category=' + c.slug}
                  >
                    <span className="category-icon">
                      <Icon size={30} strokeWidth={1.7} />
                    </span>
                    <h3>{c.name}</h3>
                    <span>{c._count.activities} ý tưởng đi chơi</span>
                  </Link>
                );
              })}
          </div>
        </section>
        <section className="outing-board" aria-labelledby="outing-board-title">
          <div className="outing-board-copy">
            <span className="outing-stamp">♥ SỔ TAY ĐI CHƠI / 01</span>
            <h2 id="outing-board-title">
              Một chiếc kèo
              <br />
              <em>đúng lúc.</em>
            </h2>
            <p>
              Không chọn món, chọn hoàn cảnh.
              <br />
              Tụi mình lọc sẵn cho bạn rồi nè!
            </p>
            <svg
              className="outing-doodle"
              viewBox="0 0 120 44"
              aria-hidden="true"
            >
              <path d="M6 34 C 36 8, 72 34, 108 14" />
              <path d="M96 8 L 111 13 L 103 27" />
            </svg>
          </div>
          <div className="outing-tickets">
            {[
              [
                '01',
                '💸',
                'Ví mỏng vẫn vui',
                'Ngân sách tối đa 200k / 1 người',
                '/explore?budget=200000',
              ],
              [
                '02',
                '☂️',
                'Trú mưa một chút',
                'Khám phá hoạt động trong nhà ấm áp',
                '/explore?indoor=true',
              ],
              [
                '03',
                '🌿',
                'Muốn ra ngoài hít thở',
                'Đổi không khí với hoạt động ngoài trời',
                '/explore?indoor=false',
              ],
            ].map(([number, icon, title, subtitle, href]) => (
              <Link className="outing-ticket" href={href} key={number}>
                <span className="outing-ticket-icon" aria-hidden="true">
                  {icon}
                </span>
                <span className="outing-ticket-text">
                  <strong>{title}</strong>
                  <small>{subtitle}</small>
                </span>
                <span className="outing-ticket-end">
                  <small>{number}</small>
                  <span className="outing-ticket-arrow" aria-hidden="true">
                    <ArrowUpRight size={17} strokeWidth={2.6} />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
