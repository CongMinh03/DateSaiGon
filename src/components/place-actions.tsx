'use client';
import { Share2 } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export function ExploreBack({ children }: { children: React.ReactNode }) {
  const from = useSearchParams().get('from');
  const query = new URLSearchParams(from ?? '').toString();
  return (
    <Link
      className="breadcrumb-back"
      href={query ? '/explore?' + query : '/explore'}
      replace
    >
      {children}
    </Link>
  );
}
export function PlaceActions({ name, slug }: { name: string; slug: string }) {
  const [message, setMessage] = useState('');
  return (
    <>
      <div className="button-row" style={{ justifyContent: 'flex-start' }}>
        <button
          className="button button-outline"
          onClick={async () => {
            try {
              const url =
                window.location.origin + '/places/' + encodeURIComponent(slug);
              if (navigator.share)
                await navigator.share({
                  title: name,
                  url,
                });
              else {
                await navigator.clipboard.writeText(url);
                setMessage('Đã sao chép liên kết');
              }
            } catch (error) {
              if (error instanceof DOMException && error.name === 'AbortError')
                return;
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
