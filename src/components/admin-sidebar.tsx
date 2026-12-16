'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  MapPin,
  Users,
  Layers,
  Sparkles,
  Upload,
  MessageSquare,
  Flag,
  History,
  Plus,
} from 'lucide-react';

type BadgeMap = {
  places: number;
  pendingPlaces: number;
  reports: number;
  reviews: number;
};

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  badgeKey?: 'places' | 'reports' | 'reviews';
};

const GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Tổng quan',
    items: [
      { href: '/admin', label: 'Bảng điều khiển', icon: LayoutDashboard, exact: true },
      { href: '/admin/users', label: 'Người dùng & Truy cập', icon: Users },
    ],
  },
  {
    title: 'Nội dung & Dữ liệu',
    items: [
      { href: '/admin/places', label: 'Địa điểm', icon: MapPin, badgeKey: 'places' as const },
      { href: '/admin/categories', label: 'Danh mục', icon: Layers },
      { href: '/admin/activities', label: 'Hoạt động', icon: Sparkles },
      { href: '/admin/import', label: 'Import CSV / JSON', icon: Upload },
    ],
  },
  {
    title: 'Kiểm duyệt & Hệ thống',
    items: [
      { href: '/admin/reviews', label: 'Đánh giá', icon: MessageSquare, badgeKey: 'reviews' as const },
      { href: '/admin/reports', label: 'Báo cáo lỗi', icon: Flag, badgeKey: 'reports' as const },
      { href: '/admin/audit-logs', label: 'Nhật ký thao tác', icon: History },
    ],
  },
];

export function AdminSidebar({ badges }: { badges: BadgeMap }) {
  const pathname = usePathname();

  return (
    <aside className="admin-sidebar" aria-label="Điều hướng quản trị">
      <Link href="/admin/places/new" className="button button-primary admin-quick-add">
        <Plus size={16} />
        Thêm địa điểm mới
      </Link>

      {GROUPS.map((group) => (
        <div key={group.title} className="admin-nav-group">
          <div className="admin-nav-group-title">{group.title}</div>
          <div className="admin-nav-links">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(item.href + '/');
              const count =
                item.badgeKey === 'places'
                  ? badges.places
                  : item.badgeKey === 'reports'
                    ? badges.reports
                    : item.badgeKey === 'reviews'
                      ? badges.reviews
                      : 0;
              const isAlert =
                (item.badgeKey === 'reports' && badges.reports > 0) ||
                (item.badgeKey === 'places' && badges.pendingPlaces > 0);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`admin-nav-item${active ? ' is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  <span className="admin-nav-item-main">
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </span>
                  {item.badgeKey && count > 0 && (
                    <span className={`admin-nav-badge${isAlert ? ' is-alert' : ''}`}>
                      {count > 999 ? `${(count / 1000).toFixed(1)}k` : count}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </aside>
  );
}
