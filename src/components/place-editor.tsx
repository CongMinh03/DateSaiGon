'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type ActivityOption = { id: string; name: string; category: { name: string } };
type PlaceDraft = {
  name: string;
  slug: string;
  description: string;
  address: string;
  area: string;
  priceMin: number | null;
  priceMax: number | null;
  priceUnit: 'PERSON' | 'COUPLE' | 'VISIT' | 'HOUR' | 'NIGHT';
  activityIds: string[];
  imageUrl?: string;
  sourceUrl?: string;
  licenseInformation?: string;
  openingHours?: unknown;
};

function toSlug(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}
function minutesToTime(value: number | undefined) {
  if (typeof value !== 'number') return '';
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
}
function firstOpeningSlot(raw: unknown) {
  if (!raw || typeof raw !== 'object') return {};
  const slot = (raw as Record<string, { open?: number; close?: number }>)['1'];
  return { open: minutesToTime(slot?.open), close: minutesToTime(slot?.close) };
}

export function PlaceEditor({
  id,
  initial,
  areas,
  activities,
}: {
  id?: string;
  initial: PlaceDraft;
  areas: string[];
  activities: ActivityOption[];
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<PlaceDraft>(initial);
  const initialSlot = firstOpeningSlot(initial.openingHours);
  const [allDay, setAllDay] = useState(initialSlot.open === '00:00' && initialSlot.close === '24:00');
  const [price, setPrice] = useState<number | null>(initial.priceMax ?? initial.priceMin ?? null);
  const [openTime, setOpenTime] = useState(initialSlot.open);
  const [closeTime, setCloseTime] = useState(initialSlot.close);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const update = <K extends keyof PlaceDraft>(key: K, value: PlaceDraft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  async function save(archive = false) {
    if (archive && !confirm('Ẩn địa điểm khỏi khám phá và gợi ý?')) return;
    setBusy(true);
    setMessage('');
    try {
      if (!allDay && (openTime && !closeTime) || (!allDay && (!openTime && closeTime)))
        throw new Error('Hãy chọn đủ giờ mở cửa và giờ đóng cửa');
      const toMinutes = (time: string) => {
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
      };
      let closeMinutes = closeTime ? toMinutes(closeTime) : 0;
      if (!allDay && openTime && closeTime && closeMinutes <= toMinutes(openTime))
        closeMinutes += 1440;
      const openingHours = allDay
        ? Object.fromEntries(Array.from({ length: 7 }, (_, day) => [day, { open: 0, close: 1440 }]))
        : openTime && closeTime
        ? Object.fromEntries(Array.from({ length: 7 }, (_, day) => [day, { open: toMinutes(openTime), close: closeMinutes }]))
        : undefined;
      const payload = {
        ...draft,
        priceMin: price === null ? null : Number(price),
        priceMax: price === null ? null : Number(price),
        durationMinutes: 90,
        activityIds: [...new Set(draft.activityIds)],
        imageUrl: draft.imageUrl?.trim() || null,
        sourceUrl: draft.sourceUrl?.trim() || undefined,
        licenseInformation:
          draft.licenseInformation?.trim() || 'Chờ kiểm tra quyền sử dụng',
        ...(openingHours ? { openingHours } : { openingHours: undefined }),
      };
      const res = await fetch('/api/admin/places' + (id ? '/' + id : ''), {
        method: archive ? 'DELETE' : id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        ...(archive ? {} : { body: JSON.stringify(payload) }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Chưa lưu được địa điểm');
      if (json.data?.committed === false)
        throw new Error(JSON.stringify(json.data.rows));
      setMessage('Đã lưu. Địa điểm đang chờ xác minh trước khi xuất bản.');
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Chưa lưu được');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel">
      <h1>{id ? 'Sửa địa điểm' : 'Thêm địa điểm thủ công'}</h1>
      <p>Điền các trường có dấu *; địa điểm mới sẽ nằm trong hàng chờ xác minh.</p>
      <div className="filter-form admin-place-form">
        <label className="field">Tên địa điểm *<input required value={draft.name} onChange={(e) => { update('name', e.target.value); if (!id && !draft.slug) update('slug', toSlug(e.target.value)); }} /></label>
        <label className="field">Slug *<input required value={draft.slug} onChange={(e) => update('slug', e.target.value)} placeholder="ten-dia-diem" /></label>
        <label className="field">Khu vực cũ *<select required value={draft.area} onChange={(e) => update('area', e.target.value)}><option value="">Chọn khu vực</option>{areas.map((area) => <option key={area}>{area}</option>)}</select></label>
        <label className="field admin-field-wide">Mô tả *<textarea required value={draft.description} onChange={(e) => update('description', e.target.value)} rows={4} /></label>
        <label className="field admin-field-wide">Địa chỉ *<input required value={draft.address} onChange={(e) => update('address', e.target.value)} /></label>
        <label className="field">Giá tham khảo / người<input type="number" min="0" value={price ?? ''} onChange={(e) => setPrice(e.target.value === '' ? null : Number(e.target.value))} placeholder="Ví dụ: 150000" /></label>
        <label className="field">Đơn vị giá<select value={draft.priceUnit} onChange={(e) => update('priceUnit', e.target.value as PlaceDraft['priceUnit'])}><option value="PERSON">Mỗi người</option><option value="COUPLE">Hai người</option><option value="VISIT">Mỗi lượt</option><option value="HOUR">Mỗi giờ</option><option value="NIGHT">Mỗi đêm</option></select></label>
        <label className="field admin-field-wide">Hoạt động *<select multiple required value={draft.activityIds} onChange={(e) => update('activityIds', Array.from(e.target.selectedOptions, (option) => option.value))}>{activities.map((activity) => <option key={activity.id} value={activity.id}>[{activity.category.name}] {activity.name}</option>)}</select><small>Giữ Ctrl/Cmd để chọn nhiều hoạt động.</small></label>
        <label className="field admin-field-wide">Link ảnh công khai<input type="url" value={draft.imageUrl || ''} onChange={(e) => update('imageUrl', e.target.value)} placeholder="https://…" /></label>
        <label className="field admin-field-wide">Nguồn địa điểm hoặc website chính thức<input type="url" value={draft.sourceUrl || ''} onChange={(e) => update('sourceUrl', e.target.value)} placeholder="https://…" /></label>
        <label className="field admin-field-wide">Thông tin quyền sử dụng ảnh/nguồn<input value={draft.licenseInformation || ''} onChange={(e) => update('licenseInformation', e.target.value)} placeholder="Ảnh từ website chính thức…" /></label>
        <div className="admin-hours-row admin-field-wide"><label className="admin-all-day"><input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} /> Mở cửa 24 giờ</label><label className="field">Giờ mở cửa<input type="time" disabled={allDay} value={openTime} onChange={(e) => setOpenTime(e.target.value)} /></label><label className="field">Giờ đóng cửa<input type="time" disabled={allDay} value={closeTime} onChange={(e) => setCloseTime(e.target.value)} /></label><small>Khung giờ áp dụng cả tuần. Nếu đóng sớm hơn giờ mở, hệ thống hiểu là đóng vào ngày hôm sau.</small></div>
      </div>
      <div className="button-row">
        <button className="button button-primary" disabled={busy} onClick={() => void save()}>{busy ? 'Đang lưu…' : 'Lưu địa điểm'}</button>
        {id && <button className="button button-outline" disabled={busy} onClick={() => void save(true)}>Đánh dấu đóng cửa</button>}
      </div>
      <p role="status">{message}</p>
    </div>
  );
}
