import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { AuthForm } from '@/components/auth-form';
import { Mascot } from '@/components/mascot';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Đăng ký',
  robots: { index: false, follow: false },
};
export default async function Page() {
  if (await currentUser()) redirect('/profile');
  return (
    <div className="page-shell content-page">
      <div className="panel auth-panel">
        <Mascot small />
        <h1>Tạo tài khoản của bạn</h1>
        <p>Lưu những góc hẹn yêu thích chỉ với một tài khoản.</p>
        <AuthForm register />
        <p style={{ fontSize: '.75rem', marginTop: 20 }}>
          Bằng việc đăng ký, bạn đồng ý với{' '}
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
