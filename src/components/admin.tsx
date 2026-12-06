'use client';
import { parseCsv } from '@/features/csv';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
export function ImportPanel() {
  const [text, setText] = useState('[]');
  const [result, setResult] = useState('');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  async function send(preview: boolean) {
    setBusy(true);
    try {
      const parsed: unknown = JSON.parse(text);
      // Accept both a normal JSON array and a copied/pasted nested array.
      const rows =
        Array.isArray(parsed) && parsed.length === 1 && Array.isArray(parsed[0])
          ? parsed[0]
          : parsed;
      const res = await fetch('/api/admin/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preview, rows }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setResult(JSON.stringify(json.data, null, 2));
      setReady(
        preview && json.data.rows.every((r: { error?: string }) => !r.error),
      );
    } catch (e) {
      setResult(e instanceof Error ? e.message : 'Có lỗi xảy ra');
      setReady(false);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="panel">
      <h1>Import địa điểm</h1>
      <p>
        CSV / JSON · tối đa 100 dòng / lần, 128 KB. Dữ liệu mới luôn ở trạng
        thái chờ xác minh.
      </p>
      <p>
        Không ghi đè địa điểm đã tồn tại. Xem mẫu tại docs/import-example.json.
      </p>
      <label className="field" style={{ marginTop: 20 }}>
        Chọn tệp CSV hoặc JSON
        <input
          type="file"
          accept=".csv,.json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setReady(false);
            try {
              if (file.size > 131072) throw new Error('Tệp vượt quá 128 KB');
              const content = await file.text();
              const rows = file.name.toLowerCase().endsWith('.csv')
                ? parseCsv(content)
                : JSON.parse(content);
              setText(JSON.stringify(rows, null, 2));
              setResult('Đã đọc tệp. Bấm kiểm tra để xác thực từng dòng.');
            } catch (error) {
              setResult(
                error instanceof Error ? error.message : 'Không đọc được tệp',
              );
            }
          }}
        />
      </label>
      <label className="field" style={{ marginTop: 20 }}>
        Dữ liệu JSON
        <textarea
          className="control"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setReady(false);
          }}
          rows={12}
          spellCheck={false}
        />
      </label>
      <div className="button-row" style={{ justifyContent: 'flex-start' }}>
        <button
          className="button button-outline"
          onClick={() => send(true)}
          disabled={busy}
        >
          Kiểm tra & xem trước
        </button>
        <button
          className="button button-primary"
          onClick={() => {
            if (window.confirm('Nhập các dòng hợp lệ vào kho chờ xác minh?'))
              void send(false);
          }}
          disabled={!ready || busy}
        >
          Xác nhận import
        </button>
      </div>
      <pre className="import-result" role="status">
        {result || 'Chưa kiểm tra dữ liệu.'}
      </pre>
    </div>
  );
}
export function VerifyAllButton({ pendingCount }: { pendingCount: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <button
        type="button"
        className="button button-outline"
        disabled={busy || pendingCount === 0}
        onClick={async () => {
          if (
            !window.confirm(
              `Xác minh tất cả ${pendingCount} địa điểm đã có nguồn dữ liệu?`,
            )
          )
            return;
          setBusy(true);
          setMessage('');
          try {
            const res = await fetch('/api/admin/places/verify-all', {
              method: 'POST',
            });
            const json = await res.json();
            if (!res.ok) throw new Error(json.error);
            setMessage(
              `Đã xác minh ${json.data.verifiedCount} địa điểm thành công.`,
            );
            router.refresh();
          } catch (e) {
            setMessage(
              e instanceof Error ? e.message : 'Chưa xác minh tất cả được',
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? 'Đang xác minh…' : `Xác minh tất cả (${pendingCount})`}
      </button>
      {message && (
        <span role="status" className="feedback" style={{ marginTop: 0 }}>
          {message}
        </span>
      )}
    </div>
  );
}
export function VerifyButton({
  id,
  verified,
}: {
  id: string;
  verified: boolean;
}) {
  const router = useRouter();
  const [message, setMessage] = useState('');
  return (
    <>
      <button
        className="button button-outline"
        onClick={async () => {
          if (
            !window.confirm(
              verified
                ? 'Đánh dấu địa điểm cần cập nhật?'
                : 'Bạn đã kiểm tra nguồn, địa chỉ, giá và quyền sử dụng dữ liệu?',
            )
          )
            return;
          try {
            const res = await fetch('/api/admin/places/' + id, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                verificationStatus: verified ? 'NEEDS_UPDATE' : 'VERIFIED',
              }),
            });
            const json = await res.json();
            if (!res.ok) throw new Error(json.error);
            router.refresh();
          } catch (e) {
            setMessage(e instanceof Error ? e.message : 'Chưa cập nhật được');
          }
        }}
      >
        {verified ? 'Cần cập nhật' : 'Xác minh'}
      </button>
      <p role="status">{message}</p>
    </>
  );
}
export function DeletePlaceButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function remove() {
    if (!window.confirm(`Ẩn địa điểm “${name}” khỏi website?`)) return;
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/admin/places/' + id, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || 'Chưa xoá được địa điểm');
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Chưa xoá được địa điểm',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        type="button"
        className="button button-danger"
        onClick={remove}
        disabled={busy}
      >
        {busy ? 'Đang xoá…' : 'Xoá'}
      </button>
      {message && <span role="alert">{message}</span>}
    </>
  );
}
