'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, Search, Image as ImageIcon } from 'lucide-react';

type ActivityOption = { id: string; name: string; category: { name: string } };
type PlaceDraft = {
  name: string;
  slug: string;
  description: string;
  address: string;
  area: string;
  latitude: number | null;
  longitude: number | null;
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
  if (!raw || typeof raw !== 'object') return { open: '', close: '' };
  const rec = raw as Record<string, { open?: number; close?: number }>;
  const slot = rec['1'] || rec['0'] || Object.values(rec)[0];
  return {
    open: minutesToTime(slot?.open),
    close: minutesToTime(slot?.close),
  };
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
  const [allDay, setAllDay] = useState(
    initialSlot.open === '00:00' &&
      (initialSlot.close === '24:00' || initialSlot.close === '23:59'),
  );
  const [openTime, setOpenTime] = useState(initialSlot.open || '');
  const [closeTime, setCloseTime] = useState(initialSlot.close || '');
  const [activitySearch, setActivitySearch] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  const update = <K extends keyof PlaceDraft>(key: K, value: PlaceDraft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const toggleActivity = (actId: string) => {
    setDraft((current) => {
      const exists = current.activityIds.includes(actId);
      return {
        ...current,
        activityIds: exists
          ? current.activityIds.filter((x) => x !== actId)
          : [...current.activityIds, actId],
      };
    });
  };

  const groupedActivities = useMemo(() => {
    const q = activitySearch.trim().toLowerCase();
    const groups = new Map<string, ActivityOption[]>();
    for (const act of activities) {
      if (
        q &&
        !act.name.toLowerCase().includes(q) &&
        !act.category.name.toLowerCase().includes(q)
      ) {
        continue;
      }
      const list = groups.get(act.category.name) ?? [];
      list.push(act);
      groups.set(act.category.name, list);
    }
    return Array.from(groups.entries());
  }, [activities, activitySearch]);

  async function save(archive = false) {
    if (archive && !confirm('Ẩn địa điểm khỏi khám phá và gợi ý?')) return;
    setBusy(true);
    setMessage('');
    setIsError(false);
    try {
      if (!archive && draft.activityIds.length === 0) {
        throw new Error('Vui lòng chọn ít nhất 1 hoạt động cho địa điểm.');
      }
      if (
        (!allDay && openTime && !closeTime) ||
        (!allDay && !openTime && closeTime)
      ) {
        throw new Error('Hãy chọn đủ giờ mở cửa và giờ đóng cửa.');
      }
      const toMinutes = (time: string) => {
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
      };
      let closeMinutes = closeTime ? toMinutes(closeTime) : 0;
      if (!allDay && openTime && closeTime && closeMinutes <= toMinutes(openTime))
        closeMinutes += 1440;
      const openingHours = allDay
        ? Object.fromEntries(
            Array.from({ length: 7 }, (_, day) => [
              day,
              { open: 0, close: 1440 },
            ]),
          )
        : openTime && closeTime
          ? Object.fromEntries(
              Array.from({ length: 7 }, (_, day) => [
                day,
                { open: toMinutes(openTime), close: closeMinutes },
              ]),
            )
          : undefined;
      const payload = {
        ...draft,
        latitude: draft.latitude === null ? null : Number(draft.latitude),
        longitude: draft.longitude === null ? null : Number(draft.longitude),
        priceMin: draft.priceMin === null ? null : Number(draft.priceMin),
        priceMax:
          draft.priceMax !== null
            ? Number(draft.priceMax)
            : draft.priceMin !== null
              ? Number(draft.priceMin)
              : null,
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
      setMessage(
        archive
          ? 'Đã ẩn địa điểm thành công.'
          : 'Đã lưu thành công! Bạn có thể duyệt hiển thị ngay trong danh sách Địa điểm.',
      );
      router.refresh();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : 'Chưa lưu được');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-stack">
      <div className="panel">
        <div className="admin-section-head">
          <div>
            <Link href="/admin/places" className="admin-back-link">
              <ArrowLeft size={14} /> Quay lại danh sách địa điểm
            </Link>
            <h1 style={{ marginTop: 6 }}>
              {id ? 'Chỉnh sửa địa điểm' : 'Thêm địa điểm mới'}
            </h1>
            <p>
              Điền các thông tin có dấu *. Sau khi lưu, bạn có thể kiểm duyệt
              ngay trong bảng Địa điểm.
            </p>
          </div>
        </div>

        <div className="admin-editor-section">
          <h2>1. Thông tin cơ bản</h2>
          <div className="filter-form admin-place-form">
            <label className="field">
              Tên địa điểm *
              <input
                required
                value={draft.name}
                onChange={(e) => {
                  update('name', e.target.value);
                  if (!id && !draft.slug) update('slug', toSlug(e.target.value));
                }}
                placeholder="Ví dụ: Dalaland Coffee"
              />
            </label>
            <label className="field">
              Đường dẫn (Slug) *
              <input
                required
                value={draft.slug}
                onChange={(e) => update('slug', e.target.value)}
                placeholder="dalaland-coffee"
              />
            </label>
            <label className="field">
              Quận / Khu vực *
              <select
                required
                value={draft.area}
                onChange={(e) => update('area', e.target.value)}
              >
                <option value="">Chọn quận / khu vực</option>
                {areas.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </label>
            <label className="field admin-field-wide">
              Địa chỉ chi tiết *
              <input
                required
                value={draft.address}
                onChange={(e) => update('address', e.target.value)}
                placeholder="Số nhà, tên đường, phường, quận..."
              />
            </label>
            <label className="field admin-field-wide">
              Mô tả ngắn *
              <textarea
                required
                value={draft.description}
                onChange={(e) => update('description', e.target.value)}
                rows={3}
                placeholder="Không gian, điểm nổi bật, món đặc trưng..."
              />
            </label>
          </div>
        </div>

        <div className="admin-editor-section">
          <div className="admin-section-head" style={{ marginBottom: 10 }}>
            <div>
              <h2>
                2. Nhóm hoạt động * ({draft.activityIds.length} đã chọn)
              </h2>
              <p>Bấm trực tiếp vào từng thẻ để chọn hoặc bỏ chọn.</p>
            </div>
            <div className="admin-search-wrap" style={{ maxWidth: 260 }}>
              <Search size={15} />
              <input
                type="search"
                value={activitySearch}
                onChange={(e) => setActivitySearch(e.target.value)}
                placeholder="Tìm nhanh hoạt động..."
              />
            </div>
          </div>

          <div className="admin-activity-picker">
            {groupedActivities.map(([catName, items]) => (
              <div key={catName} className="admin-activity-group">
                <div className="admin-activity-group-title">{catName}</div>
                <div className="admin-chip-wrap">
                  {items.map((act) => {
                    const selected = draft.activityIds.includes(act.id);
                    return (
                      <button
                        type="button"
                        key={act.id}
                        className={`admin-chip${selected ? ' is-selected' : ''}`}
                        onClick={() => toggleActivity(act.id)}
                      >
                        {selected && <Check size={13} />}
                        {act.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-editor-section">
          <h2>3. Giá tham khảo, Tọa độ & Giờ mở cửa</h2>
          <div className="filter-form admin-place-form">
            <label className="field">
              Giá thấp nhất (VNĐ)
              <input
                type="number"
                min="0"
                value={draft.priceMin ?? ''}
                onChange={(e) =>
                  update(
                    'priceMin',
                    e.target.value === '' ? null : Number(e.target.value),
                  )
                }
                placeholder="Ví dụ: 50000"
              />
            </label>
            <label className="field">
              Giá cao nhất (VNĐ)
              <input
                type="number"
                min="0"
                value={draft.priceMax ?? ''}
                onChange={(e) =>
                  update(
                    'priceMax',
                    e.target.value === '' ? null : Number(e.target.value),
                  )
                }
                placeholder="Ví dụ: 150000"
              />
            </label>
            <label className="field">
              Đơn vị giá
              <select
                value={draft.priceUnit}
                onChange={(e) =>
                  update('priceUnit', e.target.value as PlaceDraft['priceUnit'])
                }
              >
                <option value="PERSON">Mỗi người</option>
                <option value="VISIT">Mỗi lượt</option>
                <option value="HOUR">Mỗi giờ</option>
                <option value="NIGHT">Mỗi đêm</option>
                <option value="COUPLE">Hai người</option>
              </select>
            </label>
            <label className="field">
              Vĩ độ (Latitude)
              <input
                type="number"
                step="any"
                value={draft.latitude ?? ''}
                onChange={(e) =>
                  update(
                    'latitude',
                    e.target.value === '' ? null : Number(e.target.value),
                  )
                }
                placeholder="10.775659"
              />
            </label>
            <label className="field">
              Kinh độ (Longitude)
              <input
                type="number"
                step="any"
                value={draft.longitude ?? ''}
                onChange={(e) =>
                  update(
                    'longitude',
                    e.target.value === '' ? null : Number(e.target.value),
                  )
                }
                placeholder="106.700424"
              />
            </label>
            <div className="admin-hours-row admin-field-wide">
              <label className="admin-all-day">
                <input
                  type="checkbox"
                  checked={allDay}
                  onChange={(e) => setAllDay(e.target.checked)}
                />{' '}
                Mở cửa 24 giờ
              </label>
              <label className="field">
                Giờ mở cửa
                <input
                  type="time"
                  disabled={allDay}
                  value={openTime}
                  onChange={(e) => setOpenTime(e.target.value)}
                />
              </label>
              <label className="field">
                Giờ đóng cửa
                <input
                  type="time"
                  disabled={allDay}
                  value={closeTime}
                  onChange={(e) => setCloseTime(e.target.value)}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="admin-editor-section">
          <h2>4. Hình ảnh & Nguồn xác thực</h2>
          <div className="admin-image-editor-row">
            <div className="admin-image-preview">
              {draft.imageUrl?.trim() ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={draft.imageUrl.trim()} alt="Xem trước ảnh địa điểm" />
              ) : (
                <div className="admin-image-placeholder">
                  <ImageIcon size={24} />
                  <span>Chưa có ảnh (sẽ dùng ảnh minh họa theo hoạt động)</span>
                </div>
              )}
            </div>
            <div className="filter-form admin-place-form" style={{ flex: 1 }}>
              <label className="field admin-field-wide">
                Đường dẫn ảnh (URL hoặc /uploads/places/...)
                <input
                  value={draft.imageUrl || ''}
                  onChange={(e) => update('imageUrl', e.target.value)}
                  placeholder="https://... hoặc /uploads/places/..."
                />
              </label>
              <label className="field admin-field-wide">
                Website chính thức hoặc nguồn tham khảo
                <input
                  type="url"
                  value={draft.sourceUrl || ''}
                  onChange={(e) => update('sourceUrl', e.target.value)}
                  placeholder="https://..."
                />
              </label>
              <label className="field admin-field-wide">
                Ghi chú bản quyền nguồn
                <input
                  value={draft.licenseInformation || ''}
                  onChange={(e) => update('licenseInformation', e.target.value)}
                  placeholder="Ảnh từ website chính thức..."
                />
              </label>
            </div>
          </div>
        </div>

        <div className="admin-editor-footer">
          <button
            type="button"
            className="button button-primary"
            disabled={busy}
            onClick={() => void save()}
          >
            {busy ? 'Đang lưu…' : 'Lưu thay đổi'}
          </button>
          {id && (
            <button
              type="button"
              className="button button-outline"
              disabled={busy}
              onClick={() => void save(true)}
            >
              Đánh dấu đóng cửa / Ẩn
            </button>
          )}
          <Link href="/admin/places" className="button button-outline">
            Hủy
          </Link>
        </div>

        {message && (
          <div
            role="status"
            className={`admin-status-banner${isError ? ' is-error' : ' is-success'}`}
          >
            {message}
          </div>
        )}
      </div>
    </div>
  );
}
