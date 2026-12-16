'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { home as data } from '@/lib/static-catalog';
import { RandomExperience } from '@/components/random-experience';
export default function Page() {
  return (
    <Suspense>
      <Game />
    </Suspense>
  );
}
function Game() {
  const mode = useSearchParams().get('mode');
  const initialMode = mode === 'trio' || mode === 'match' ? mode : 'box';

  return (
    <div className="page-shell content-page">
      <div className="page-title">
        <span className="pill">Để bất ngờ dẫn lối</span>
        <h1>Không biết đi đâu?</h1>
        <p>Không cần biết mình muốn gì. Chỉ cần sẵn sàng cho một điều mới.</p>
      </div>
      {data.demo && (
        <p className="notice">
          Đang thử với dữ liệu minh họa. Các gợi ý chưa phải địa điểm thực tế.
        </p>
      )}
      <RandomExperience
        key={initialMode}
        initialMode={initialMode}
        areas={data.areas}
        categories={data.categories}
      />
    </div>
  );
}
