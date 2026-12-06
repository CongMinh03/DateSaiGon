'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
export function TaxonomyEditor({
  kind,
  rows,
}: {
  kind: 'categories' | 'activities';
  rows: { id: string; name: string; slug: string }[];
}) {
  const router = useRouter();
  const [id, setId] = useState('');
  const [text, setText] = useState(
    kind === 'categories'
      ? '{"name":"","slug":"","color":"pink"}'
      : '{"name":"","slug":"","description":"","categoryId":"","indoor":true}',
  );
  const [message, setMessage] = useState('');
  async function save(remove = false) {
    if (remove && !confirm('Xóa bản ghi chưa được sử dụng này?')) return;
    try {
      const res = await fetch('/api/admin/' + kind + (id ? '/' + id : ''), {
        method: remove ? 'DELETE' : id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        ...(remove ? {} : { body: text }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setMessage('Đã cập nhật.');
      router.refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Lỗi dữ liệu');
    }
  }
  return (
    <div className="panel">
      <h1>{kind === 'categories' ? 'Danh mục' : 'Hoạt động'}</h1>
      <p>
        Chọn bản ghi để sửa, hoặc tạo mới. Xóa chỉ khả dụng khi chưa có dữ liệu
        liên kết.
      </p>
      <label className="field">
        Bản ghi
        <select
          value={id}
          onChange={(e) => {
            setId(e.target.value);
            const row = rows.find((r) => r.id === e.target.value);
            setText(
              JSON.stringify(
                row || {
                  name: '',
                  slug: '',
                  ...(kind === 'categories'
                    ? { color: 'pink' }
                    : { categoryId: '', description: '', indoor: true }),
                },
                null,
                2,
              ),
            );
          }}
        >
          <option value="">Tạo mới</option>
          {rows.map((r) => (
            <option value={r.id} key={r.id}>
              {r.name} · {r.id}
            </option>
          ))}
        </select>
      </label>
      <label className="field" style={{ marginTop: 15 }}>
        Dữ liệu JSON
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
        />
      </label>
      <div className="button-row">
        <button className="button button-primary" onClick={() => save()}>
          Lưu
        </button>
        {id && (
          <button className="button button-outline" onClick={() => save(true)}>
            Xóa
          </button>
        )}
      </div>
      <p role="status">{message}</p>
    </div>
  );
}
