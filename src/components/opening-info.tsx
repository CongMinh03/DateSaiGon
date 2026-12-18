'use client';
import { useEffect, useState } from 'react';
import { todayHours } from '@/lib/venue-display';

export function OpeningInfo({
  raw,
  schedule,
}: {
  raw: unknown;
  schedule?: string | null;
}) {
  const [hours, set] = useState<string | null>(null);
  useEffect(() => {
    if (schedule || !raw) return;
    const update = () => set(todayHours(raw));
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, [raw, schedule]);
  return <span>{schedule || hours || 'Giờ mở cửa chưa cập nhật'}</span>;
}
