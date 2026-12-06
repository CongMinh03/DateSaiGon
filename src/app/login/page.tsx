import { authEnabled, currentUser } from '@/lib/auth';
import { LoginButton, LogoutButton } from '@/components/auth-buttons';
import { Mascot } from '@/components/mascot';
import Link from 'next/link';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Đăng nhập',
  robots: { index: false, follow: false },
};
export default async function Page() {
  const user = await currentUser();
  return (
    <div className="page-shell content-page">
      <div className="panel auth-panel">
        <Mascot small />
        <h1>
          {user
            ? 'Chào ' + (user.name || 'bạn') + '!'
            : 'Giữ lại những góc hẹn yêu thích.'}
        </h1>
        <p>
          {user
            ? 'Những cuộc hẹn nhỏ đang chờ hai đứa.'
            : 'Đăng nhập để lưu địa điểm và chia sẻ đánh giá của mình.'}
        </p>
        {user ? (
          <div className="button-row">
            <Link className="button button-primary" href="/favorites">
              Địa điểm đã lưu
            </Link>
            <LogoutButton />
          </div>
        ) : authEnabled ? (
          <LoginButton />
        ) : (
          <div className="notice">
            Đăng nhập Google chưa được bật. Quản trị viên cần cấu hình Google
            OAuth và khóa phiên đăng nhập trước khi sử dụng tài khoản.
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
