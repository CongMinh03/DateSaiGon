'use client';
import { Share2, Star, Flag } from 'lucide-react';
import { useState } from 'react';
export function PlaceActions({ id, name }: { id: string; name: string }) {
  const [message, setMessage] = useState('');
  const [report, setReport] = useState(false);
  return (
    <>
      <div className="button-row" style={{ justifyContent: 'flex-start' }}>
        <a href="#reviews" className="button button-primary">
          <Star size={17} />
          Đánh giá địa điểm
        </a>
        <button
          className="button button-outline"
          onClick={async () => {
            try {
              if (navigator.share)
                await navigator.share({
                  title: name,
                  url: window.location.href,
                });
              else {
                await navigator.clipboard.writeText(window.location.href);
                setMessage('Đã sao chép liên kết');
              }
            } catch {
              setMessage('Chưa chia sẻ được liên kết.');
            }
          }}
        >
          <Share2 size={16} />
          Chia sẻ
        </button>
        <button
          className="button button-ghost"
          onClick={() => setReport(!report)}
        >
          <Flag size={15} />
          Báo thông tin sai
        </button>
      </div>
      {report && (
        <form
          className="panel"
          action={async (form) => {
            try {
              const res = await fetch('/api/reports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  placeId: id,
                  reason: form.get('reason'),
                }),
              });
              const json = await res.json();
              if (!res.ok) throw new Error(json.error);
              setMessage('Đã gửi báo cáo. Cảm ơn bạn đã giúp dữ liệu tốt hơn!');
              setReport(false);
            } catch (e) {
              setMessage(e instanceof Error ? e.message : 'Chưa gửi được');
            }
          }}
        >
          <label className="field">
            Thông tin cần sửa
            <textarea name="reason" minLength={10} maxLength={1000} required />
          </label>
          <button className="button button-primary" style={{ marginTop: 12 }}>
            Gửi báo cáo
          </button>
        </form>
      )}
      <p role="status" className="feedback">
        {message}
      </p>
    </>
  );
}
