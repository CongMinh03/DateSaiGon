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
  durationMinutes: number;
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
  const [hoursText, setHoursText] = useState(
    initial.openingHours ? JSON.stringify(initial.openingHours, null, 2) : '',
  );
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const update = <K extends keyof PlaceDraft>(key: K, value: PlaceDraft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  async function save(archive = false) {
    if (archive && !confirm('Ẩn địa điểm khỏi khám phá và gợi ý?')) return;
    setBusy(true);
    setMessage('');
    try {
      let openingHours: unknown;
      if (hoursText.trim()) {
        try {
          openingHours = JSON.parse(hoursText);
        } catch {
          throw new Error('Giờ mở cửa phải là JSON hợp lệ');
        }
      }
      const payload = {
        ...draft,
        priceMin: draft.priceMin === null ? null : Number(draft.priceMin),
        priceMax: draft.priceMax === null ? null : Number(draft.priceMax),
        durationMinutes: Number(draft.durationMinutes),
        activityIds: [...new Set(draft.activityIds)],
        imageUrl: draft.imageUrl?.trim() || null,
        sourceUrl: draft.sourceUrl?.trim() || undefined,
        licenseInformation:
          draft.licenseInformation?.trim() || 'Chờ kiểm tra quyền sử dụng',
        ...(openingHours ? { openingHours } : {}),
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
        <label className="field">Giá thấp nhất<input type="number" min="0" value={draft.priceMin ?? ''} onChange={(e) => update('priceMin', e.target.value === '' ? null : Number(e.target.value))} /></label>
        <label className="field">Giá cao nhất<input type="number" min="0" value={draft.priceMax ?? ''} onChange={(e) => update('priceMax', e.target.value === '' ? null : Number(e.target.value))} /></label>
        <label className="field">Đơn vị giá<select value={draft.priceUnit} onChange={(e) => update('priceUnit', e.target.value as PlaceDraft['priceUnit'])}><option value="PERSON">Mỗi người</option><option value="COUPLE">Hai người</option><option value="VISIT">Mỗi lượt</option><option value="HOUR">Mỗi giờ</option><option value="NIGHT">Mỗi đêm</option></select></label>
        <label className="field">Thời lượng (phút)<input type="number" min="15" max="1440" value={draft.durationMinutes} onChange={(e) => update('durationMinutes', Number(e.target.value))} /></label>
        <label className="field admin-field-wide">Hoạt động *<select multiple required value={draft.activityIds} onChange={(e) => update('activityIds', Array.from(e.target.selectedOptions, (option) => option.value))}>{activities.map((activity) => <option key={activity.id} value={activity.id}>[{activity.category.name}] {activity.name}</option>)}</select><small>Giữ Ctrl/Cmd để chọn nhiều hoạt động.</small></label>
        <label className="field admin-field-wide">Link ảnh công khai<input type="url" value={draft.imageUrl || ''} onChange={(e) => update('imageUrl', e.target.value)} placeholder="https://…" /></label>
        <label className="field admin-field-wide">Nguồn địa điểm hoặc website chính thức<input type="url" value={draft.sourceUrl || ''} onChange={(e) => update('sourceUrl', e.target.value)} placeholder="https://…" /></label>
        <label className="field admin-field-wide">Thông tin quyền sử dụng ảnh/nguồn<input value={draft.licenseInformation || ''} onChange={(e) => update('licenseInformation', e.target.value)} placeholder="Ảnh từ website chính thức…" /></label>
        <label className="field admin-field-wide">Giờ mở cửa (JSON, không bắt buộc)<textarea value={hoursText} onChange={(e) => setHoursText(e.target.value)} rows={5} placeholder={'{"1":{"open":480,"close":1320}}'} spellCheck={false} /></label>
      </div>
      <div className="button-row">
        <button className="button button-primary" disabled={busy} onClick={() => void save()}>{busy ? 'Đang lưu…' : 'Lưu địa điểm'}</button>
        {id && <button className="button button-outline" disabled={busy} onClick={() => void save(true)}>Đánh dấu đóng cửa</button>}
      </div>
      <p role="status">{message}</p>
    </div>
  );
}
