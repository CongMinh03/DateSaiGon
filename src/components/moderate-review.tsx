'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
export function ModerateReview({
  id,
  published,
}: {
  id: string;
  published: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  return (
    <>
      <button
        className="button button-outline"
        disabled={busy}
        onClick={async () => {
          if (
            !confirm(
              published
                ? 'Ẩn đánh giá này khỏi trang công khai?'
                : 'Khôi phục đánh giá này?',
            )
          )
            return;
          setBusy(true);
          try {
            const res = await fetch('/api/admin/reviews/' + id, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ published: !published }),
            });
            const json = await res.json();
            if (!res.ok) throw new Error(json.error);
            router.refresh();
          } catch (e) {
            setMessage(e instanceof Error ? e.message : 'Chưa cập nhật được');
          } finally {
            setBusy(false);
          }
        }}
      >
        {published ? 'Ẩn đánh giá' : 'Khôi phục'}
      </button>
      <p role="status">{message}</p>
    </>
  );
}
