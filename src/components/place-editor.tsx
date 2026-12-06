'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
export function PlaceEditor({
  id,
  initial,
}: {
  id?: string;
  initial: unknown;
}) {
  const router = useRouter();
  const [text, setText] = useState(JSON.stringify(initial, null, 2));
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function save(archive = false) {
    if (archive && !confirm('Ẩn địa điểm khỏi khám phá và gợi ý?')) return;
    setBusy(true);
    try {
      const res = await fetch('/api/admin/places' + (id ? '/' + id : ''), {
        method: archive ? 'DELETE' : id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        ...(archive ? {} : { body: text }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      if (json.data?.committed === false)
        throw new Error(JSON.stringify(json.data.rows));
      setMessage('Đã lưu. Nội dung mới cần xác minh trước khi xuất bản.');
      router.refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Chưa lưu được');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="panel">
      <h1>{id ? 'Sửa địa điểm' : 'Thêm địa điểm'}</h1>
      <p>
        Giá chưa xác định phải là null. Dùng ID hoạt động từ mục Hoạt động. Mọi
        thay đổi được ghi nhật ký.
      </p>
      <label className="field" style={{ marginTop: 20 }}>
        Dữ liệu địa điểm
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={22}
          spellCheck={false}
        />
      </label>
      <div className="button-row">
        <button
          className="button button-primary"
          disabled={busy}
          onClick={() => save()}
        >
          Lưu địa điểm
        </button>
        {id && (
          <button
            className="button button-outline"
            disabled={busy}
            onClick={() => save(true)}
          >
            Đánh dấu đóng cửa
          </button>
        )}
      </div>
      <p role="status">{message}</p>
    </div>
  );
}
