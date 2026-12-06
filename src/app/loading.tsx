import { Heart } from 'lucide-react';
export default function Loading() {
  return (
    <div className="loading" role="status">
      <Heart />
      Đang chuẩn bị một cuộc hẹn nhỏ…
    </div>
  );
}
