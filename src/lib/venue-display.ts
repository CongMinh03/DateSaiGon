import type { CardData } from './static-catalog';
import { money } from './utils';

export function priceLabel(
  place: Pick<
    CardData,
    'priceMin' | 'priceMax' | 'priceUnit' | 'referencePrice'
  >,
) {
  const reference =
    place.priceMin == null && place.priceMax == null
      ? place.referencePrice
      : undefined;
  const min = reference?.min ?? place.priceMin;
  const max = reference?.max ?? place.priceMax;
  const unit = place.priceUnit;
  if (min == null && max == null) return 'Giá chưa cập nhật';
  if (max === 0) return 'Miễn phí';
  const amount =
    max === null
      ? 'Từ ' + money(min!)
      : min != null && min < max
        ? money(min) + ' – ' + money(max)
        : money(max);
  const suffix = (
    {
      PERSON: 'người',
      COUPLE: '2 người',
      NIGHT: 'đêm',
      HOUR: 'giờ',
      VISIT: 'lượt',
    } as Record<string, string>
  )[unit];
  return amount + ' / ' + suffix + ' (Giá tham khảo)';
}

// Keep split shifts and weekday restrictions from the original OSM text.
// Flattened legacy slots can incorrectly report a venue as open on days off.
export function venueSchedule(description: string) {
  const marker = 'Giờ mở cửa tham khảo: ';
  const at = description.indexOf(marker);
  if (at < 0) return { description, schedule: null };
  const days: Record<string, string> = {
    Mo: 'T2',
    Tu: 'T3',
    We: 'T4',
    Th: 'T5',
    Fr: 'T6',
    Sa: 'T7',
    Su: 'CN',
    PH: 'Ngày lễ',
  };
  const schedule = description
    .slice(at + marker.length)
    .trim()
    .replace(/\.$/, '')
    .replace(/Mo-Su /g, 'Hằng ngày ')
    .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b/g, (day) => days[day])
    .replace(/\boff\b/g, 'nghỉ')
    .replace(/;\s*/g, ' · ');
  return { description: description.slice(0, at).trim(), schedule };
}

export function todayHours(raw: unknown, now = Date.now()) {
  if (!raw || typeof raw !== 'object') return null;
  const slots = raw as Record<string, { open: number; close: number }>;
  const day = new Date(now + 7 * 3600000).getUTCDay();
  const slot =
    slots[day] ?? (Object.keys(slots).length === 1 ? slots[0] : undefined);
  if (
    !slot ||
    !Number.isInteger(slot.open) ||
    !Number.isInteger(slot.close) ||
    slot.close <= slot.open
  )
    return null;
  if (slot.open === 0 && slot.close === 1440) return 'Mở cửa 24 giờ';
  const fmt = (n: number) =>
    String(Math.floor((n % 1440) / 60)).padStart(2, '0') +
    ':' +
    String(n % 60).padStart(2, '0');
  return fmt(slot.open) + ' – ' + fmt(slot.close);
}
