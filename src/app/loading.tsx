import { Heart } from 'lucide-react';
export default function Loading() {
  return (
    <div className="loading" role="status">
      <Heart size={28} fill="currentColor" />
      <span>Đang mở trang…</span>
    </div>
  );
}
