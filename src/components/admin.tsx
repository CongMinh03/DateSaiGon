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
      const rows: unknown = JSON.parse(text);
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
