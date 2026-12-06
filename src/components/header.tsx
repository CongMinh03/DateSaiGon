'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, MapPin, Star, Sparkles, House } from 'lucide-react';
const links = [
  { href: '/', name: 'Trang chủ', icon: House },
  { href: '/explore', name: 'Khám phá', icon: MapPin },
  { href: '/random', name: 'Hộp tình yêu', icon: Sparkles },
  { href: '/reviews', name: 'Góc đánh giá', icon: Star },
];
export function Header() {
  const path = usePathname();
  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Link
            href="/"
            className="brand"
            aria-label="Hẹn Đâu Đây? — Trang chủ"
          >
            <span className="brand-icon">
              <Heart fill="currentColor" size={24} />
            </span>
            <span>
              hẹn đâu đây<span className="brand-question">?</span>
              <small>HẸN MỘT CHÚT, THƯƠNG NHIỀU HƠN</small>
            </span>
          </Link>
          <nav className="desktop-nav" aria-label="Điều hướng chính">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={path === l.href ? 'active' : ''}
              >
                {l.name}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <Link
              href="/favorites"
              className="icon-button"
              aria-label="Địa điểm yêu thích"
            >
              <Heart size={21} />
            </Link>
            <Link href="/login" className="button button-outline login-link">
              Đăng nhập
            </Link>
          </div>
        </div>
      </header>
      <nav className="mobile-nav" aria-label="Điều hướng di động">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={path === l.href ? 'active' : ''}
          >
            <l.icon size={20} />
            {l.name}
          </Link>
        ))}
      </nav>
    </>
  );
}
