'use client';
import { useRouter } from 'next/navigation';
import { MapPin, Wallet, Sparkles, Search } from 'lucide-react';
export function QuickFilter({ areas }: { areas: string[] }) {
  const router = useRouter();
  return (
    <form
      className="quick-filter"
      action={(form) => {
        const q = new URLSearchParams();
        for (const [key, value] of form.entries())
          if (value) q.set(key, value.toString());
        router.push('/explore?' + q.toString());
      }}
    >
      <label>
        <MapPin size={20} />
        <span>
          Khu vực
          <select name="area">
            <option value="">Khắp Sài Gòn</option>
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </span>
      </label>
      <label>
        <Wallet size={20} />
        <span>
          Ngân sách cho hai người
          <select name="budget">
            <option value="">Thoải mái một chút</option>
            <option value="200000">Dưới 200.000đ</option>
            <option value="500000">Dưới 500.000đ</option>
            <option value="1000000">Dưới 1.000.000đ</option>
          </select>
        </span>
      </label>
      <label>
        <Sparkles size={20} />
        <span>
          Không gian
          <select name="indoor">
            <option value="">Tùy hứng hôm nay</option>
            <option value="true">Ấm áp trong nhà</option>
            <option value="false">Hít thở ngoài trời</option>
          </select>
        </span>
      </label>
      <button className="button button-primary" type="submit">
        <Search size={18} />
        Tìm chỗ hẹn
      </button>
    </form>
  );
}
