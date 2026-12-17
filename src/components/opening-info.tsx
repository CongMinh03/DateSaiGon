'use client';
import { useEffect, useState } from 'react';
function fmtTime(mins: number) {
  const normalized = mins % 1440;
  const h = Math.floor(normalized / 60)
    .toString()
    .padStart(2, '0');
  const m = (normalized % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}
function getOpeningInfo(raw: unknown) {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, { open?: number; close?: number }>;
  const vnNow = new Date(Date.now() + 7 * 3600 * 1000);
  const day = String(vnNow.getUTCDay());
  const slot = record[day] || record['0'];
  const previous = record[String((vnNow.getUTCDay() + 6) % 7)] ??
    (Object.keys(record).length === 1 ? record['0'] : undefined);
  if (!slot || typeof slot.open !== 'number' || typeof slot.close !== 'number')
    return null;
  const nowMin = vnNow.getUTCHours() * 60 + vnNow.getUTCMinutes();
  if (slot.open === 0 && slot.close === 1440)
    return {
      range: 'Mở cửa 24 giờ',
      status: 'open' as const,
      label: 'Mở cửa 24 giờ',
    };
  const validPrevious: { open: number; close: number } | null =
    previous &&
    typeof previous.open === 'number' &&
    typeof previous.close === 'number'
      ? { open: previous.open, close: previous.close }
      : null;
  const overnightPrevious =
    validPrevious !== null &&
    validPrevious.close > 1440 &&
    nowMin < validPrevious.close - 1440;
  const activeSlot: { open: number; close: number } = overnightPrevious
    ? validPrevious!
    : { open: slot.open as number, close: slot.close as number };
  const isOpen =
    overnightPrevious || (nowMin >= slot.open && nowMin < slot.close);
  const closingSoon =
    isOpen &&
    activeSlot.close - (overnightPrevious ? nowMin + 1440 : nowMin) <= 45;
  return {
    range: `${fmtTime(activeSlot.open)} – ${fmtTime(activeSlot.close)}`,
    status: closingSoon
      ? ('closing' as const)
      : isOpen
        ? ('open' as const)
        : ('closed' as const),
    label: closingSoon
      ? 'Sắp đóng cửa'
      : isOpen
        ? 'Đang mở cửa'
        : 'Đã đóng cửa',
  };
}

export function OpeningInfo({ raw }: { raw: unknown }) {
  const [hours, set] = useState<ReturnType<typeof getOpeningInfo>>(null);
  useEffect(() => {
    const update = () => set(getOpeningInfo(raw));
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, [raw]);
  return hours ? (
    <>
      Giờ mở cửa hôm nay: {hours.range}
      <span className={'status-badge ' + hours.status}>{hours.label}</span>
    </>
  ) : (
    'Giờ mở cửa chưa cập nhật'
  );
}
