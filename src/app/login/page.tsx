import { redirect } from 'next/navigation';
import { authEnabled, currentUser } from '@/lib/auth';
import { AuthForm } from '@/components/auth-form';
import { Mascot } from '@/components/mascot';
import Link from 'next/link';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Đăng nhập',
  robots: { index: false, follow: false },
};
export default async function Page() {
  const user = await currentUser();
  if (user) redirect('/profile');
  return (
    <div className="page-shell content-page">
      <div className="panel auth-panel">
        <Mascot small />
        <h1>Giữ lại những góc hẹn yêu thích.</h1>
        <p>Đăng nhập để lưu địa điểm yêu thích cho những buổi hẹn sau.</p>
        {authEnabled ? (
          <AuthForm />
        ) : (
          <div className="notice">
            Đăng nhập chưa sẵn sàng. Vui lòng thử lại sau.
          </div>
        )}
        <p style={{ fontSize: '.75rem', marginTop: 20 }}>
          Bằng việc đăng nhập, bạn đồng ý với{' '}
          <Link href="/terms" className="text-link">
            Điều khoản
          </Link>{' '}
          và{' '}
          <Link href="/privacy" className="text-link">
            Chính sách bảo mật
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
