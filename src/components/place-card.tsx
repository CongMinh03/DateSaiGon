'use client';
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
  Clock,
} from 'lucide-react';
import { useState } from 'react';
import type { PlaceView } from '@/lib/static-catalog';
import { money } from '@/lib/utils';
import { personCost } from '@/features/engine';
import { useAppSession } from './session-context';
import { ActivityIllustration } from './activity-illustration';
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
  exploreQuery,
  onPreview,
  saved = false,
  onRemoved,
  accentClass,
}: {
  place: PlaceView;
  exploreQuery?: string;
  onPreview?: (place: PlaceView) => void;
  saved?: boolean;
  onRemoved?: () => void;
  accentClass?: string;
}) {
  const href = '/places/' + place.slug +
    (exploreQuery ? '?from=' + encodeURIComponent(exploreQuery) : '');
  const { favoriteIds, loaded, setFavoriteLocal } = useAppSession();
  const preview = onPreview ? (event: { preventDefault(): void }) => {
    event.preventDefault();
    onPreview(place);
  } : undefined;
  const favorite = loaded ? favoriteIds.has(place.id) : saved;
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [imageVisible, setImageVisible] = useState(Boolean(place.imageUrl));
  const firstActivity = place.activities[0]?.activity;
  const category = firstActivity?.category;
  const cost = personCost(
    place.priceMax,
    place.priceUnit,
    place.durationMinutes,
  );
  const hours = loaded ? formatTodayHours(place.openingHours) : null;
  async function toggle() {
    setBusy(true);
    try {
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
            unoptimized
            className="place-photo"
            src={place.imageUrl}
            alt={`Ảnh ${place.name}`}
            loading="lazy"
            decoding="async"
            onError={() => setImageVisible(false)}
          />
        )}
        <Link
          href={href}
          onNavigate={preview}
          aria-haspopup={onPreview ? 'dialog' : undefined}
          className="art-link"
          aria-label={'Xem ' + place.name}
        >
          {!imageVisible && (
            <ActivityIllustration
              activitySlug={firstActivity?.slug}
              placeName={place.name}
              label={firstActivity?.name || category?.name || 'Địa điểm'}
            />
          )}
        </Link>
        <button
          className={'favorite ' + (favorite ? 'selected' : '')}
          onClick={toggle}
          disabled={busy || !loaded}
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
        <Link href={href} onNavigate={preview} aria-haspopup={onPreview ? 'dialog' : undefined}>
          <h3>{place.name}</h3>
        </Link>
        <p className="place-address">
          <MapPin size={14} />
          {place.area}
        </p>
        <div className="place-facts">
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
