import Link from 'next/link';
import { Heart } from 'lucide-react';
export function Footer() {
  return (
    <footer className="footer">
      <div>
        <Link href="/" className="brand">
          hẹn đâu đây?
        </Link>
        <p>Một chút bất ngờ. Thêm nhiều kỷ niệm.</p>
      </div>
      <div className="footer-links">
        <Link href="/collections">Bộ sưu tập</Link>
        <Link href="/trending">Được yêu thích</Link>
        <Link href="/about">Về tụi mình</Link>
        <Link href="/privacy">Quyền riêng tư</Link>
        <Link href="/terms">Điều khoản</Link>
        <Link href="/about#data">Nguồn dữ liệu</Link>
      </div>
      <span className="footer-note">
        Làm bằng <Heart size={13} fill="currentColor" /> tại Sài Gòn
      </span>
    </footer>
  );
}
