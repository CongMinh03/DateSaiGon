import { currentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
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
        </div>
      </div>
    );
  return (
    <div className="page-shell content-page admin-layout">
      <nav className="admin-sidebar" aria-label="Quản trị">
        <Link href="/admin">Tổng quan</Link>
        <Link href="/admin/places">Địa điểm</Link>
        <Link href="/admin/categories">Danh mục</Link>
        <Link href="/admin/activities">Hoạt động</Link>
        <Link href="/admin/import">Import dữ liệu</Link>
        <Link href="/admin/reviews">Đánh giá</Link>
        <Link href="/admin/reports">Báo cáo</Link>
        <Link href="/admin/audit-logs">Nhật ký</Link>
      </nav>
      <div>{children}</div>
    </div>
  );
}
