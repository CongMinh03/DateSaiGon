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
    <div className="page-shell content-page game-page">
      <div className="page-title">
        <h1>Chơi để chốt kèo</h1>
      </div>
      {data.demo && (
        <p className="notice">
          Đang thử với dữ liệu minh họa. Các gợi ý chưa phải địa điểm thực tế.
        </p>
      )}
      <RandomExperience
        initialMode={initialMode}
        areas={data.areas}
        categories={data.categories}
      />
    </div>
  );
}
