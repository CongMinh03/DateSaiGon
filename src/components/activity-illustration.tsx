import Image from 'next/image';

type IllustrationProps = {
  activitySlug?: string | null;
  placeName?: string | null;
  label?: string | null;
  large?: boolean;
};

const variants: Record<string, string[]> = {
  'ca-phe-tra-sua-cafe-chill': [
    'coffee-iced',
    'coffee-book',
    'coffee-break',
    'coffee-pastry',
    'coffee-garden',
  ],
  'ca-phe-tra-sua-tra-sua': ['tea-berry', 'tea-milk'],
  'chup-anh-photobooth': ['photo-bear', 'photo-pair', 'photo-pink'],
  'staycation-hotel-date': ['bed-sun', 'bed-night', 'bed-flower'],
  'an-uong-fast-food': ['burgers'],
  'an-uong-lau-nuong': ['grill'],
};

export function illustrationKey(slug?: string | null, name?: string | null) {
  if (!slug) return 'mua-sam-blind-box';
  if (!name) return slug;
  const text = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('đ', 'd');
  if (slug.startsWith('an-uong-')) {
    if (/\bpizza\b|4p['’]?s/.test(text)) return 'street-pizza';
    if (/\bsushi\b|sashimi/.test(text)) return 'an-uong-o-nhat';
    if (/\b(dimsum|dim sum|baozi|ha cao)\b/.test(text)) return 'street-buns';
    if (/\b(chay|vegan|vegetarian)\b/.test(text)) return 'street-veggie';
    if (/\b(hai san|seafood)\b/.test(text)) return 'street-fish';
    if (/\b(lau|hotpot|haidilao)\b/.test(text)) return 'an-uong-lau-nuong';
    if (/\b(bbq|nuong|gogi)\b/.test(text)) return 'street-grill';
    if (/\b(banh mi|bakery)\b/.test(text)) return 'street-bread';
    if (/\b(com|rice)\b/.test(text)) return 'street-rice';
    if (/\b(pho|bun|mi|hu tieu|ramen)\b/.test(text)) return 'street-noodles';
  }
  if (slug === 'ca-phe-tra-sua-cafe-chill') {
    if (/matcha/.test(text)) return 'ca-phe-tra-sua-matcha';
    if (/tra sua|milk tea|boba/.test(text)) return 'tea-milk';
    if (/bakery|croissant|tiem banh/.test(text)) return 'coffee-pastry';
  }
  const pool = variants[slug];
  if (!pool) return slug;
  // Keep the same scene in search, favorites, game previews and details.
  let hash = 0;
  for (const char of name)
    hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0;
  return pool[hash % (pool.length + 1)] ?? slug;
}

export function ActivityIllustration({
  activitySlug,
  placeName,
  label,
  large = false,
}: IllustrationProps) {
  const key = illustrationKey(activitySlug, placeName);
  return (
    <div className={`activity-scene${large ? ' is-large' : ''}`}>
      <Image
        fill
        unoptimized
        src={`/illustrations/dates/${key}.svg`}
        alt=""
        className="activity-scene-img"
        loading={large ? 'eager' : 'lazy'}
      />
      <span className="activity-scene-badge">
        Minh họa{label ? ` · ${label}` : ''}
      </span>
    </div>
  );
}
