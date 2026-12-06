import Link from 'next/link';
import { Mascot } from '@/components/mascot';
export default function NotFound() {
  return (
    <div className="page-shell content-page">
      <div className="page-title">
        <Mascot small />
        <h1>Hình như mình đi lạc rồi.</h1>
        <p>Trang này chưa có hoặc không còn được chia sẻ.</p>
        <Link
          href="/"
          className="button button-primary"
          style={{ marginTop: 20 }}
        >
          Về nhà thôi
        </Link>
      </div>
    </div>
  );
}
