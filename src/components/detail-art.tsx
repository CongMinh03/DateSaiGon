'use client';
import Image from 'next/image';
import { useState } from 'react';
import { ActivityIllustration } from './activity-illustration';

export function DetailArt({
  url,
  name,
  slug,
  label,
}: {
  url: string | null;
  name: string;
  slug?: string;
  label?: string;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  if (!url || failed === url)
    return (
      <ActivityIllustration
        activitySlug={slug}
        placeName={name}
        label={label || 'Địa điểm'}
        large
      />
    );
  return (
    <Image
      width={600}
      height={420}
      unoptimized
      className="detail-photo"
      src={url}
      alt={'Ảnh ' + name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(url)}
    />
  );
}
