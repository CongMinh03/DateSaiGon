'use client';

type IllustrationProps = {
  categorySlug?: string | null;
  activitySlug?: string | null;
  label?: string | null;
  large?: boolean;
};

type ThemeKey =
  | 'photobooth'
  | 'photo'
  | 'cafe'
  | 'food'
  | 'night'
  | 'entertainment'
  | 'shopping'
  | 'outdoor'
  | 'staycation'
  | 'sports'
  | 'spa'
  | 'culture'
  | 'workshop';

function resolveTheme(
  categorySlug?: string | null,
  activitySlug?: string | null,
): ThemeKey {
  const act = (activitySlug || '').toLowerCase();
  const cat = (categorySlug || '').toLowerCase();
  if (act.includes('photobooth') || act.includes('self-photo'))
    return 'photobooth';
  if (cat.includes('chup-anh')) return 'photo';
  if (cat.includes('ca-phe') || cat === 'cafe') return 'cafe';
  if (cat.includes('an-uong')) return 'food';
  if (cat.includes('chill-ve-dem')) return 'night';
  if (cat.includes('giai-tri')) return 'entertainment';
  if (cat.includes('mua-sam')) return 'shopping';
  if (cat.includes('ngoai-troi')) return 'outdoor';
  if (cat.includes('staycation')) return 'staycation';
  if (cat.includes('the-thao')) return 'sports';
  if (cat.includes('thu-gian')) return 'spa';
  if (cat.includes('van-hoa')) return 'culture';
  if (cat.includes('workshop')) return 'workshop';
  return 'cafe';
}

const PALETTES: Record<ThemeKey, { bg1: string; bg2: string; accent: string }> = {
  photobooth: { bg1: '#ffe5f1', bg2: '#ffd0e6', accent: '#ff4f87' },
  photo: { bg1: '#fce7f3', bg2: '#e9d5ff', accent: '#c026d3' },
  cafe: { bg1: '#fff1e6', bg2: '#fde2cf', accent: '#c26d3a' },
  food: { bg1: '#fff3d6', bg2: '#ffe1b5', accent: '#e06b2d' },
  night: { bg1: '#e6e0ff', bg2: '#d5cbff', accent: '#6d4aff' },
  entertainment: { bg1: '#ffe4ec', bg2: '#ffefc7', accent: '#ec4899' },
  shopping: { bg1: '#ffe8f5', bg2: '#ffd9ec', accent: '#e11d74' },
  outdoor: { bg1: '#e4f8eb', bg2: '#ccf1da', accent: '#1f9d62' },
  staycation: { bg1: '#e6f4ff', bg2: '#d2e9ff', accent: '#2563eb' },
  sports: { bg1: '#e2f7f5', bg2: '#c8f0ec', accent: '#0d9488' },
  spa: { bg1: '#f3e8ff', bg2: '#fce7f3', accent: '#a855f7' },
  culture: { bg1: '#fef3e2', bg2: '#f7e1c0', accent: '#b45309' },
  workshop: { bg1: '#ffece5', bg2: '#ffe1f0', accent: '#db2777' },
};

function SceneArt({ theme }: { theme: ThemeKey }) {
  const stroke = '#4a2234';
  switch (theme) {
    case 'photobooth':
      return (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Booth body */}
          <rect x="44" y="28" width="96" height="106" rx="16" fill="#fff" />
          <rect x="52" y="36" width="80" height="22" rx="8" fill="#ff74a4" />
          <circle cx="92" cy="47" r="5" fill="#fff59d" />
          {/* Curtain */}
          <path d="M56 64 H104 V124 H56 Z" fill="#ffd6e7" />
          <path d="M68 64 V124 M80 64 V124 M92 64 V124" strokeWidth="2" opacity="0.55" />
          {/* Camera screen */}
          <rect x="110" y="68" width="16" height="24" rx="4" fill="#d2e9ff" />
          <circle cx="118" cy="76" r="3" fill="#fff" />
          {/* 4-cut photo strip */}
          <g transform="rotate(8 156 84)">
            <rect x="142" y="42" width="38" height="86" rx="6" fill="#fff" />
            <rect x="147" y="48" width="28" height="16" rx="3" fill="#ffe1ec" />
            <rect x="147" y="68" width="28" height="16" rx="3" fill="#e0f2fe" />
            <rect x="147" y="88" width="28" height="16" rx="3" fill="#fef3c7" />
            <rect x="147" y="108" width="28" height="14" rx="3" fill="#dcfce7" />
            <path d="M161 54 c-2-2-5 0-4 3 1 2 4 4 4 4s3-2 4-4c1-3-2-5-4-3z" fill="#ff4f87" stroke="none" />
          </g>
        </g>
      );

    case 'photo':
      return (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Polaroid behind */}
          <g transform="rotate(-10 85 80)">
            <rect x="44" y="34" width="64" height="76" rx="8" fill="#fff" />
            <rect x="50" y="40" width="52" height="46" rx="4" fill="#e0f2fe" />
            <circle cx="66" cy="56" r="7" fill="#fde047" />
            <path d="M52 84 L68 68 L80 78 L90 64 L100 84 Z" fill="#86efac" />
          </g>
          {/* Cute pastel camera */}
          <rect x="82" y="58" width="96" height="66" rx="16" fill="#fff" />
          <path d="M104 58 L112 46 H148 L156 58 Z" fill="#ffb3d1" />
          <circle cx="130" cy="91" r="21" fill="#ffd6e7" />
          <circle cx="130" cy="91" r="13" fill="#4a2234" />
          <circle cx="125" cy="86" r="4" fill="#fff" stroke="none" />
          <rect x="156" y="68" width="12" height="8" rx="3" fill="#fef08a" />
        </g>
      );

    case 'cafe':
      return (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Steam */}
          <path d="M78 44 Q73 34 79 26 M94 42 Q89 32 95 24 M110 44 Q105 34 111 26" fill="none" stroke="#d97757" />
          {/* Coffee cup */}
          <path d="M56 56 H124 V92 C124 112 108 124 90 124 C72 124 56 112 56 92 Z" fill="#fff" />
          <path d="M124 66 H134 C142 66 146 72 146 80 C146 88 142 94 134 94 H124" fill="none" />
          <path d="M90 78 c-4-5-11-1-9 5 2 5 9 9 9 9s7-4 9-9c2-6-5-10-9-5z" fill="#ff74a4" stroke="none" />
          <ellipse cx="90" cy="128" rx="48" ry="8" fill="#fbd5c0" />
          {/* Boba tea cup */}
          <path d="M148 56 H184 L178 124 H154 Z" fill="#ffe6f0" />
          <rect x="145" y="50" width="42" height="8" rx="4" fill="#ff8ab5" />
          <path d="M168 28 L164 50" strokeWidth="4" stroke="#ff4f87" />
          <circle cx="160" cy="112" r="4" fill="#4a2234" stroke="none" />
          <circle cx="170" cy="115" r="4" fill="#4a2234" stroke="none" />
          <circle cx="165" cy="103" r="4" fill="#4a2234" stroke="none" />
        </g>
      );

    case 'food':
      return (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Steam */}
          <path d="M96 36 Q91 26 97 18 M116 34 Q111 24 117 16 M136 36 Q131 26 137 18" fill="none" stroke="#f97316" />
          {/* Ramen / Hotpot bowl */}
          <path d="M54 74 H176 C174 108 150 128 115 128 C80 128 56 108 54 74 Z" fill="#ff74a4" />
          <rect x="86" y="128" width="58" height="8" rx="4" fill="#fff" />
          {/* Broth & toppings */}
          <ellipse cx="115" cy="74" rx="61" ry="15" fill="#fff7ed" />
          <circle cx="94" cy="72" r="10" fill="#fde047" />
          <circle cx="94" cy="72" r="5" fill="#f97316" stroke="none" />
          <ellipse cx="136" cy="74" rx="14" ry="8" fill="#fca5a5" />
          <circle cx="116" cy="68" r="6" fill="#86efac" />
          {/* Chopsticks */}
          <path d="M132 46 L186 30 M136 54 L190 42" strokeWidth="3.5" stroke="#9a3412" />
        </g>
      );

    case 'night':
      return (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Crescent moon & stars */}
          <path d="M62 34 A16 16 0 1 0 82 54 A12 12 0 1 1 62 34 Z" fill="#fef08a" />
          {/* City skyline */}
          <rect x="44" y="84" width="24" height="46" rx="4" fill="#c4b5fd" />
          <rect x="72" y="68" width="28" height="62" rx="4" fill="#a78bfa" />
          <rect x="164" y="76" width="24" height="54" rx="4" fill="#c4b5fd" />
          {/* Cocktail glass */}
          <path d="M104 54 H160 L132 92 Z" fill="#ff8ab5" />
          <path d="M114 66 H150 L132 88 Z" fill="#ffe4ec" stroke="none" />
          <path d="M132 92 V126 M114 126 H150" />
          <circle cx="156" cy="54" r="9" fill="#fde047" />
          <path d="M136 66 L152 36" stroke="#fff" strokeWidth="3" />
        </g>
      );

    case 'entertainment':
      return (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Popcorn bucket */}
          <circle cx="72" cy="54" r="10" fill="#fef9c3" />
          <circle cx="88" cy="48" r="11" fill="#fef08a" />
          <circle cx="102" cy="55" r="9" fill="#fef9c3" />
          <path d="M62 60 H112 L104 126 H70 Z" fill="#fff" />
          <path d="M74 60 L78 126 M87 60 V126 M100 60 L96 126" stroke="#ff4f87" strokeWidth="5" />
          <path d="M62 60 H112 L104 126 H70 Z" fill="none" />
          {/* Cinema ticket */}
          <g transform="rotate(8 152 86)">
            <rect x="122" y="54" width="64" height="42" rx="8" fill="#ffd6e7" />
            <path d="M142 54 V96" strokeDasharray="4 4" />
            <path d="M158 67 l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#fde047" strokeWidth="2" />
          </g>
        </g>
      );

    case 'shopping':
      return (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Tall pink bag */}
          <path d="M84 52 C84 36 106 36 106 52" fill="none" />
          <rect x="64" y="52" width="62" height="74" rx="10" fill="#ff8ab5" />
          <path d="M95 78 c-4-5-11-1-9 5 2 5 9 9 9 9s7-4 9-9c2-6-5-10-9-5z" fill="#fff" stroke="none" />
          {/* Front cream bag */}
          <path d="M132 66 C132 52 152 52 152 66" fill="none" />
          <rect x="112" y="66" width="60" height="62" rx="10" fill="#fff" />
          <path d="M112 86 H172" stroke="#ffd6e7" strokeWidth="8" />
          <rect x="112" y="66" width="60" height="62" rx="10" fill="none" />
        </g>
      );

    case 'outdoor':
      return (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Sun & cloud */}
          <circle cx="164" cy="40" r="14" fill="#fde047" />
          <path d="M46 48 H84 C90 48 92 40 86 38 C84 30 72 30 68 36 C60 32 48 38 46 48 Z" fill="#fff" />
          {/* Hills */}
          <path d="M36 124 Q92 84 148 124 Z" fill="#86efac" />
          <path d="M96 124 Q146 90 194 124 Z" fill="#4ade80" />
          {/* Park tree */}
          <rect x="80" y="88" width="10" height="34" rx="4" fill="#b45309" />
          <circle cx="85" cy="72" r="22" fill="#34d399" />
          <circle cx="74" cy="78" r="13" fill="#6ee7b7" stroke="none" />
          {/* Picnic basket */}
          <rect x="128" y="96" width="38" height="24" rx="6" fill="#fcd34d" />
          <path d="M136 96 C136 82 158 82 158 96" fill="none" />
        </g>
      );

    case 'staycation':
      return (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Window */}
          <rect x="126" y="30" width="52" height="46" rx="8" fill="#bae6fd" />
          <circle cx="162" cy="46" r="8" fill="#fde047" />
          <path d="M126 54 H178 M152 30 V76" strokeWidth="2" />
          {/* Cozy hotel bed */}
          <rect x="46" y="64" width="16" height="62" rx="6" fill="#93c5fd" />
          <rect x="62" y="86" width="114" height="30" rx="8" fill="#fff" />
          <rect x="66" y="76" width="30" height="14" rx="6" fill="#ffd6e7" />
          <path d="M98 86 H168 C173 86 176 90 176 95 V116 H98 Z" fill="#93c5fd" />
          <path d="M54 116 V128 M168 116 V128" strokeWidth="4" />
        </g>
      );

    case 'sports':
      return (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Racket */}
          <g transform="rotate(-30 98 82)">
            <ellipse cx="98" cy="58" rx="24" ry="30" fill="#fff" />
            <path d="M84 44 V72 M98 30 V86 M112 44 V72 M76 58 H120 M80 46 H116 M80 70 H116" strokeWidth="1.5" opacity="0.45" />
            <path d="M98 88 V124" strokeWidth="6" stroke="#0d9488" />
          </g>
          {/* Shuttlecock / ball */}
          <circle cx="152" cy="96" r="18" fill="#fef08a" />
          <path d="M140 84 Q152 96 140 108 M164 84 Q152 96 164 108" fill="none" stroke="#fff" strokeWidth="2.5" />
          <circle cx="152" cy="96" r="18" fill="none" />
        </g>
      );

    case 'spa':
      return (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Lotus */}
          <path d="M115 44 C102 62 102 82 115 92 C128 82 128 62 115 44 Z" fill="#f9a8d4" />
          <path d="M115 92 C92 86 80 68 86 52 C100 58 110 74 115 92 Z" fill="#fbcfe8" />
          <path d="M115 92 C138 86 150 68 144 52 C130 58 120 74 115 92 Z" fill="#fbcfe8" />
          {/* Aroma candle */}
          <rect x="64" y="96" width="102" height="24" rx="12" fill="#fff" />
          <rect x="74" y="104" width="82" height="8" rx="4" fill="#e9d5ff" stroke="none" />
          <circle cx="164" cy="52" r="6" fill="#fef08a" />
        </g>
      );

    case 'culture':
      return (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Museum classical building */}
          <path d="M46 62 L115 32 L184 62 Z" fill="#fcd34d" />
          <rect x="52" y="62" width="126" height="10" rx="3" fill="#fff" />
          <rect x="62" y="72" width="14" height="44" fill="#fff" />
          <rect x="92" y="72" width="14" height="44" fill="#fff" />
          <rect x="124" y="72" width="14" height="44" fill="#fff" />
          <rect x="154" y="72" width="14" height="44" fill="#fff" />
          <rect x="46" y="116" width="138" height="12" rx="4" fill="#f59e0b" />
        </g>
      );

    case 'workshop':
    default:
      return (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Artist palette */}
          <path
            d="M115 36 C74 36 48 60 48 88 C48 112 68 126 92 124 C104 123 108 114 106 108 C104 102 112 96 122 98 C150 104 182 94 182 70 C182 48 152 36 115 36 Z"
            fill="#fff"
          />
          <circle cx="78" cy="70" r="8" fill="#ff74a4" />
          <circle cx="104" cy="56" r="8" fill="#fde047" />
          <circle cx="134" cy="56" r="8" fill="#86efac" />
          <circle cx="156" cy="72" r="8" fill="#93c5fd" />
          <circle cx="80" cy="96" r="7" fill="#ffe8f0" />
          {/* Paint brush */}
          <path d="M132 124 L174 82" strokeWidth="5" stroke="#c26d3a" />
          <path d="M174 82 L186 70 C188 78 182 86 174 82 Z" fill="#ff4f87" />
        </g>
      );
  }
}

export function ActivityIllustration({
  categorySlug,
  activitySlug,
  label,
  large = false,
}: IllustrationProps) {
  const theme = resolveTheme(categorySlug, activitySlug);
  const pal = PALETTES[theme];

  return (
    <div
      className={`activity-scene${large ? ' is-large' : ''}`}
      style={{
        background: `linear-gradient(135deg, ${pal.bg1} 0%, ${pal.bg2} 100%)`,
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 230 155"
        className="activity-scene-svg"
        role="img"
        aria-label={label || 'Minh họa hoạt động'}
      >
        {/* Soft decorative dots */}
        <circle cx="28" cy="28" r="5" fill="#fff" opacity="0.7" />
        <circle cx="204" cy="34" r="4" fill="#fff" opacity="0.7" />
        <circle cx="34" cy="126" r="4" fill={pal.accent} opacity="0.25" />
        <circle cx="200" cy="120" r="6" fill="#fff" opacity="0.6" />
        <SceneArt theme={theme} />
      </svg>
      {label && <span className="activity-scene-badge">{label}</span>}
    </div>
  );
}
