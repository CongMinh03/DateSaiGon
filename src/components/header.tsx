'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Heart, MapPin, Sparkles, House, User } from 'lucide-react';
import { useAppSession } from './session-context';

const links = [
  { href: '/', name: 'Trang chủ', icon: House },
  { href: '/explore', name: 'Khám phá', icon: MapPin },
  { href: '/random', name: 'Bồ ơi, đi đâu?', icon: Sparkles },
];

export function Header() {
  const path = usePathname();
  const { user, loaded } = useAppSession();
  if (path.startsWith('/admin')) return null;

  const displayName = user?.name || user?.username;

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
              <Image
                src="/logo.png"
                width={54}
                height={46}
                alt=""
                className="brand-logo-img"
                priority
              />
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
              <Heart size={20} />
            </Link>
            {!loaded ? (
              <span className="auth-pill-placeholder" aria-hidden="true" />
            ) : user ? (
              <>
                <Link
                  href="/profile"
                  className="user-pill"
                  aria-label={'Hồ sơ ' + displayName}
                >
                  <User size={16} />
                  <span>{displayName}</span>
                </Link>
              </>
            ) : (
              <Link href="/login" className="button button-outline login-link">
                Đăng nhập
              </Link>
            )}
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
