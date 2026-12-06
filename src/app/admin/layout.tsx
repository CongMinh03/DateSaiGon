import { currentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Shield, ArrowLeft } from 'lucide-react';
import { LogoutButton } from '@/components/auth-buttons';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Quản trị',
  robots: { index: false, follow: false },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();
  if (!user) redirect('/login');
  if (user.role !== 'ADMIN')
    return (
      <div className="page-shell content-page">
        <div className="empty" style={{ marginTop: 40 }}>
          <h1>Không có quyền truy cập</h1>
          <p>Khu vực này chỉ dành cho quản trị viên.</p>
          <Link href="/" className="button button-primary" style={{ marginTop: 18 }}>
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  const displayName = user.name || user.username;
  return (
    <>
      <header className="admin-topbar">
        <div className="header-inner">
          <Link href="/admin" className="brand">
            <span className="brand-icon">
              <Image
                src="/logo.png"
                width={54}
                height={46}
                alt=""
                className="brand-logo-img"
              />
            </span>
            <span>
              hẹn đâu đây<span className="brand-question">?</span>
              <small>KHU VỰC QUẢN TRỊ</small>
            </span>
          </Link>
          <div className="header-actions">
            <span className="user-pill">
              <Shield size={15} />
              <span>{displayName}</span>
            </span>
            <Link href="/" className="button button-outline login-link">
              <ArrowLeft size={15} />
              Trang người dùng
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>
      <div className="page-shell content-page admin-layout">
        <nav className="admin-sidebar" aria-label="Quản trị">
          <Link href="/admin">Tổng quan</Link>
          <Link href="/admin/users">Người dùng & Truy cập</Link>
          <Link href="/admin/places">Địa điểm</Link>
          <Link href="/admin/categories">Danh mục</Link>
          <Link href="/admin/activities">Hoạt động</Link>
          <Link href="/admin/import">Import dữ liệu</Link>
          <Link href="/admin/reports">Báo cáo</Link>
          <Link href="/admin/audit-logs">Nhật ký</Link>
        </nav>
        <div>{children}</div>
      </div>
    </>
  );
}
