'use client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Heart,
  MapPin,
  Clock,
  Coffee,
  Palette,
  Camera,
  Trees,
  Utensils,
  Ticket,
} from 'lucide-react';
import { useState } from 'react';
import type { PlaceView } from '@/server/catalog';
import { money } from '@/lib/utils';
import { coupleCost } from '@/features/engine';
export const artIcons = {
  cafe: Coffee,
  workshop: Palette,
  'chup-anh': Camera,
  'ngoai-troi': Trees,
  'an-uong': Utensils,
  'giai-tri': Ticket,
};
export function PlaceCard({
  place,
  saved = false,
  onRemoved,
}: {
  place: PlaceView;
  saved?: boolean;
  onRemoved?: () => void;
}) {
  const router = useRouter();
  const [favorite, setFavorite] = useState(saved);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const category = place.activities[0]?.activity.category;
  const Icon = artIcons[category?.slug as keyof typeof artIcons] || Coffee;
  const cost = coupleCost(
    place.priceMax,
    place.priceUnit,
    place.durationMinutes,
  );
  async function toggle() {
    setBusy(true);
    try {
      const res = await fetch(
        favorite ? '/api/favorites/' + place.id : '/api/favorites',
        {
          method: favorite ? 'DELETE' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          ...(favorite ? {} : { body: JSON.stringify({ placeId: place.id }) }),
        },
      );
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      setFavorite(!favorite);
      if (favorite) onRemoved?.();
      setMessage(favorite ? 'Đã bỏ lưu' : 'Đã lưu cho buổi hẹn sau ♡');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Chưa lưu được');
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className="place-card">
      <div className={'place-art art-' + (category?.color || 'pink')}>
        <Link
          href={'/places/' + place.slug}
          className="art-link"
          aria-label={'Xem ' + place.name}
        >
          <div className="art-window">
            <Icon size={62} strokeWidth={1.3} />
            <span>{category?.name || 'Một cuộc hẹn mới'}</span>
          </div>
          <span className="art-spark s1">✦</span>
          <span className="art-spark s2">✧</span>
          <span className="art-caption">MINH HỌA HOẠT ĐỘNG</span>
        </Link>
        <button
          className={'favorite ' + (favorite ? 'selected' : '')}
          onClick={toggle}
          disabled={busy}
          aria-label={(favorite ? 'Bỏ lưu ' : 'Lưu ') + place.name}
          aria-pressed={favorite}
        >
          <Heart size={19} fill={favorite ? 'currentColor' : 'none'} />
        </button>
        {place.isIllustrative && (
          <span className="demo-chip">Dữ liệu minh họa</span>
        )}
      </div>
      <div className="place-content">
        <div className="eyebrow">
          {place.activities[0]?.activity.name || 'Khám phá'}
        </div>
        <Link href={'/places/' + place.slug}>
          <h3>{place.name}</h3>
        </Link>
        <p className="place-address">
          <MapPin size={14} />
          {place.area}
        </p>
        <div className="place-bottom">
          <span>
            {cost === null ? 'Giá chưa cập nhật' : money(cost)}
            <small> / hai người</small>
          </span>
          <span>
            <Clock size={13} />
            {place.durationMinutes}p
          </span>
        </div>
        {message && (
          <p className="feedback" role="status">
            {message}
          </p>
        )}
      </div>
    </article>
  );
}
