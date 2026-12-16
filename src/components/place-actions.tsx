'use client';
import { Share2 } from 'lucide-react';
import { useState } from 'react';
export function PlaceActions({ name }: { name: string }) {
  const [message, setMessage] = useState('');
  return (
    <>
      <div className="button-row" style={{ justifyContent: 'flex-start' }}>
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
      </div>
      <p role="status" className="feedback">
        {message}
      </p>
    </>
  );
}
