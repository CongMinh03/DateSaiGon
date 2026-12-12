'use client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Heart,
  MapPin,
  Coffee,
  Palette,
  Camera,
  Trees,
  Utensils,
  Ticket,
  Star,
  Clock,
} from 'lucide-react';
import { useState } from 'react';
import type { PlaceView } from '@/server/catalog';
import { money } from '@/lib/utils';
import { personCost } from '@/features/engine';
import { useAppSession } from './session-context';
export const artIcons = {
  cafe: Coffee,
  workshop: Palette,
  'chup-anh': Camera,
  'ngoai-troi': Trees,
  'an-uong': Utensils,
  'giai-tri': Ticket,
};
function formatTodayHours(raw: unknown) {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, { open?: number; close?: number }>;
  // Use a fixed Vietnam timezone calculation so server and browser render the
  // same day around midnight, avoiding hydration mismatches.
  const vnNow = new Date(Date.now() + 7 * 3600 * 1000);
  const slot = record[String(vnNow.getUTCDay())] || record['0'];
  if (!slot || typeof slot.open !== 'number' || typeof slot.close !== 'number')
    return null;
  if (slot.open === 0 && slot.close === 1440) return 'Mở cửa 24 giờ';
  const fmt = (value: number) => {
    const normalized = value % 1440;
    return `${String(Math.floor(normalized / 60)).padStart(2, '0')}:${String(normalized % 60).padStart(2, '0')}`;
  };
  return `${fmt(slot.open)} – ${fmt(slot.close)}`;
}
export function PlaceCard({
  place,
  saved = false,
  onRemoved,
  accentClass,
}: {
  place: PlaceView;
  saved?: boolean;
  onRemoved?: () => void;
  accentClass?: string;
}) {
  const router = useRouter();
  const { favoriteIds, loaded, setFavoriteLocal } = useAppSession();
  const [override, setOverride] = useState<{
    base: boolean;
    value: boolean;
  } | null>(null);
  const resolvedSaved = loaded ? favoriteIds.has(place.id) : saved;
  const favorite =
    override && override.base === resolvedSaved
      ? override.value
      : resolvedSaved;
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [imageVisible, setImageVisible] = useState(Boolean(place.imageUrl));
  const category = place.activities[0]?.activity.category;
  const Icon = artIcons[category?.slug as keyof typeof artIcons] || Coffee;
  const cost = personCost(
    place.priceMax,
    place.priceUnit,
    place.durationMinutes,
  );
  const ratingCount = place.ratingSummary?.count || 0;
  const averageRating = place.ratingSummary?.average ?? null;
  const hours = formatTodayHours(place.openingHours);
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
      setOverride({ base: resolvedSaved, value: !favorite });
      setFavoriteLocal(place.id, !favorite);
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
      <div
        className={
          'place-art ' + (accentClass || 'art-' + (category?.color || 'pink'))
        }
      >
        {place.imageUrl && imageVisible && (
          <Image
            fill
            sizes="(max-width: 760px) 100vw, (max-width: 1050px) 50vw, 380px"
            unoptimized={!place.imageUrl.startsWith('/')}
            className="place-photo"
            src={place.imageUrl}
            alt={`Ảnh ${place.name}`}
            loading="lazy"
            decoding="async"
            onError={() => setImageVisible(false)}
          />
        )}
        <Link
          href={'/places/' + place.slug}
          className="art-link"
          aria-label={'Xem ' + place.name}
        >
            <div className={'art-window' + (imageVisible ? ' has-photo' : '')}>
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
        <div className="place-facts">
          {averageRating !== null && (
            <span title={`${averageRating.toFixed(1)}/5 từ ${ratingCount} đánh giá`}>
              <Star size={14} fill="currentColor" /> {averageRating.toFixed(1)}
            </span>
          )}
          {hours && (
            <span title="Khung giờ hôm nay">
              <Clock size={14} /> {hours}
            </span>
          )}
        </div>
        <div className="place-bottom">
          <span>
            {cost === null ? 'Giá chưa cập nhật' : money(cost)}
            <small> / 1 người</small>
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
