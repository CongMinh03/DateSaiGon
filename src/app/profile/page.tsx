import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Shield } from 'lucide-react';
import { currentUser } from '@/lib/auth';
import { LogoutButton } from '@/components/auth-buttons';
import { Mascot } from '@/components/mascot';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Hồ sơ cá nhân',
  robots: { index: false, follow: false },
};

export default async function ProfilePage() {
  const user = await currentUser();
  if (!user) redirect('/login');

  const displayName = user.name || user.username || 'bạn';

  return (
    <div className="page-shell content-page">
      <div className="panel auth-panel">
        <Mascot small />
        <h1>Chào {displayName}!</h1>
        <p>Những cuộc hẹn nhỏ đang chờ bạn.</p>
        <div className="button-row">
          <Link className="button button-primary" href="/favorites">
            Địa điểm đã lưu
          </Link>
          {user.role === 'ADMIN' && (
            <Link className="button button-outline" href="/admin">
              <Shield size={16} />
              Khu vực quản trị
            </Link>
          )}
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
