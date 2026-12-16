'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Heart, MapPin, Sparkles, House } from 'lucide-react';
import { useAppSession } from './session-context';

const links = [
  { href: '/', name: 'Trang chủ', icon: House },
  { href: '/explore', name: 'Khám phá', icon: MapPin },
  { href: '/random', name: 'Bồ ơi, đi đâu?', icon: Sparkles },
];

export function Header() {
  const path = usePathname();
  const { loaded, favoriteIds } = useAppSession();
  if (path.startsWith('/admin')) return null;

  const favCount = loaded ? favoriteIds.size : 0;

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
            {links.map((l) => {
              const Icon = l.icon;
              const isActive =
                l.href === '/'
                  ? path === '/'
                  : path === l.href || path.startsWith(l.href + '/');
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={isActive ? 'active' : ''}
                >
                  <Icon size={15} />
                  <span>{l.name}</span>
                </Link>
              );
            })}
          </nav>
          <div className="header-actions">
            <Link
              href="/favorites"
              className={`icon-button header-fav-btn${path === '/favorites' ? ' is-active' : ''}`}
              aria-label={`Địa điểm yêu thích (${favCount})`}
              title="Địa điểm đã lưu"
            >
              <Heart size={19} fill={favCount > 0 ? 'currentColor' : 'none'} />
              {favCount > 0 && (
                <span className="header-fav-count">{favCount}</span>
              )}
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
        <Link
          href="/favorites"
          className={path === '/favorites' ? 'active' : ''}
        >
          <Heart size={20} />
          Đã lưu{favCount > 0 ? ` (${favCount})` : ''}
        </Link>
      </nav>
    </>
  );
}
