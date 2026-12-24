import { useId } from 'react';

const TIER_COLORS = {
  bronze: ['#f4b98a', '#b9713f'],
  silver: ['#cfd4df', '#808aa0'],
  gold: ['#ffd766', '#ef9410'],
  special: ['#8f8dff', '#0a84ff'],
};

const RARITY_TO_TIER = {
  Common: 'bronze',
  Rare: 'silver',
  Epic: 'gold',
  Legendary: 'special',
};

const STROKE_PROPS = {
  fill: 'none',
  stroke: '#fff',
  strokeWidth: 9,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

function Rays({ cx = 120, cy = 120, inner = 34, outer = 48, count = 8 }) {
  let d = '';
  for (let i = 0; i < count; i += 1) {
    const a = (i * (360 / count) * Math.PI) / 180;
    d += `M${(cx + inner * Math.cos(a)).toFixed(1)} ${(cy + inner * Math.sin(a)).toFixed(1)} `;
    d += `L${(cx + outer * Math.cos(a)).toFixed(1)} ${(cy + outer * Math.sin(a)).toFixed(1)} `;
  }
  return <path d={d.trim()} {...STROKE_PROPS} />;
}

function BadgeGlyph({ id }) {
  switch (id) {
    case 'streak-3':
    case 'streak-14':
    case 'streak-50':
    case 'streak-200':
    case 'streak-365':
      return (
        <g>
          <path
            d="M120 72 C136 92 152 108 152 132 A32 32 0 0 1 88 132 C88 112 102 98 109 88 C111 98 118 102 121 96 C125 88 122 79 120 72 Z"
            fill="#fff"
          />
          {id !== 'streak-3' ? (
            <text
              x="120"
              y="142"
              textAnchor="middle"
              fill={id === 'streak-365' ? '#0a84ff' : id === 'streak-200' ? '#b45309' : '#1d1d1f'}
              fontSize="26"
              fontWeight="800"
              fontFamily="-apple-system, Inter, sans-serif"
            >
              {id.replace('streak-', '')}
            </text>
          ) : (
            <path
              d="M120 116 C129 126 134 134 134 142 A14 14 0 0 1 106 142 C106 134 112 126 120 116 Z"
              fill="rgba(0,0,0,0.18)"
            />
          )}
        </g>
      );
    case 'streak-7':
      return (
        <path
          d="M130 68 L88 128 H118 L108 172 L152 110 H122 Z"
          fill="#fff"
          stroke="#fff"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      );
    case 'streak-30':
      return (
        <g {...STROKE_PROPS}>
          <path d="M90 80 H150 V106 A30 30 0 0 1 90 106 Z" fill="rgba(255,255,255,0.2)" />
          <path d="M90 92 H74 A12 12 0 0 0 86 112 H92" />
          <path d="M150 92 H166 A12 12 0 0 1 154 112 H148" />
          <line x1="120" y1="136" x2="120" y2="158" />
          <line x1="98" y1="160" x2="142" y2="160" />
        </g>
      );
    case 'streak-100':
      return (
        <g>
          <path
            d="M72 148 L82 96 L108 118 L120 82 L132 118 L158 96 L168 148 Z"
            fill="#fff"
            stroke="#fff"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <rect x="76" y="156" width="88" height="12" rx="6" fill="#fff" />
        </g>
      );
    case 'first-hour':
      return (
        <g {...STROKE_PROPS}>
          <line x1="90" y1="76" x2="150" y2="76" />
          <line x1="90" y1="164" x2="150" y2="164" />
          <path d="M96 76 C96 108 120 112 120 120 C120 128 96 132 96 164" />
          <path d="M144 76 C144 108 120 112 120 120 C120 128 144 132 144 164" />
          <path d="M106 154 L120 138 L134 154 Z" fill="#fff" stroke="none" />
        </g>
      );
    case 'week-10h':
      return (
        <g {...STROKE_PROPS}>
          <circle cx="120" cy="126" r="38" />
          <line x1="106" y1="74" x2="134" y2="74" />
          <line x1="120" y1="74" x2="120" y2="88" />
          <line x1="120" y1="126" x2="120" y2="104" />
          <line x1="120" y1="126" x2="138" y2="136" />
        </g>
      );
    case 'deep-10h':
      return (
        <g {...STROKE_PROPS}>
          <path d="M120 72 C142 94 146 122 140 144 H100 C94 122 98 94 120 72 Z" fill="rgba(255,255,255,0.22)" />
          <circle cx="120" cy="112" r="9" fill="#fff" stroke="none" />
          <path d="M100 132 L82 146 L94 154" />
          <path d="M140 132 L158 146 L146 154" />
          <path d="M112 156 L120 172 L128 156" />
        </g>
      );
    case 'first-lesson':
      return (
        <g {...STROKE_PROPS}>
          <circle cx="120" cy="120" r="42" />
          <path d="M98 122 L114 138 L144 104" />
        </g>
      );
    case 'course-done':
      return (
        <g {...STROKE_PROPS}>
          <polygon points="120,76 168,100 120,124 72,100" fill="rgba(255,255,255,0.22)" />
          <path d="M90 112 V140 C90 152 150 152 150 140 V112" />
          <line x1="162" y1="104" x2="162" y2="140" />
        </g>
      );
    case 'cards-10':
      return (
        <g {...STROKE_PROPS}>
          <rect x="82" y="84" width="54" height="68" rx="10" transform="rotate(-8 109 118)" />
          <rect x="104" y="88" width="54" height="68" rx="10" fill="rgba(255,255,255,0.22)" />
          <line x1="118" y1="112" x2="144" y2="112" />
          <line x1="118" y1="130" x2="138" y2="130" />
        </g>
      );
    case 'cards-100':
      return (
        <g {...STROKE_PROPS}>
          <Rays cx={120} cy={120} inner={34} outer={48} count={8} />
          <circle cx="120" cy="120" r="22" fill="#fff" stroke="none" />
          <circle cx="120" cy="120" r="9" fill="rgba(0,0,0,0.2)" stroke="none" />
        </g>
      );
    case 'first-note':
    case 'notes-3':
      return (
        <g {...STROKE_PROPS}>
          <rect x="84" y="74" width="72" height="92" rx="12" fill="rgba(255,255,255,0.16)" />
          <line x1="100" y1="102" x2="140" y2="102" />
          <line x1="100" y1="122" x2="140" y2="122" />
          <line x1="100" y1="142" x2="126" y2="142" />
        </g>
      );
    case 'early-bird':
      return (
        <g {...STROKE_PROPS}>
          <circle cx="120" cy="116" r="24" fill="rgba(255,255,255,0.28)" />
          <path d="M68 148 H172" />
          <line x1="120" y1="68" x2="120" y2="82" />
          <line x1="82" y1="84" x2="92" y2="94" />
          <line x1="158" y1="84" x2="148" y2="94" />
        </g>
      );
    case 'night-owl':
      return (
        <g>
          <path
            d="M148 136 A46 46 0 1 1 104 72 A36 36 0 0 0 148 136 Z"
            fill="#fff"
          />
          <circle cx="152" cy="92" r="6" fill="rgba(255,255,255,0.85)" />
        </g>
      );
    case 'comeback':
      return (
        <g {...STROKE_PROPS}>
          <path d="M78 128 A44 44 0 1 1 128 164" />
          <polyline points="72,102 78,128 104,120" />
        </g>
      );
    case 'playlist-done':
      return (
        <g {...STROKE_PROPS}>
          <rect x="74" y="80" width="92" height="80" rx="16" fill="rgba(255,255,255,0.18)" />
          <polygon points="108,100 108,140 144,120" fill="#fff" stroke="none" />
        </g>
      );
    case 'snippets-5':
      return (
        <g {...STROKE_PROPS}>
          <polyline points="98,96 74,120 98,144" />
          <polyline points="142,96 166,120 142,144" />
          <line x1="128" y1="88" x2="112" y2="152" />
        </g>
      );
    case 'resources-5':
      return (
        <g {...STROKE_PROPS}>
          <path d="M120 92 C102 80 86 80 74 88 V152 C86 144 102 144 120 156 C138 144 154 144 166 152 V88 C154 80 138 80 120 92 Z" />
          <line x1="120" y1="92" x2="120" y2="156" />
        </g>
      );
    case 'doubts-3':
      return (
        <g {...STROKE_PROPS}>
          <path d="M120 76 A32 32 0 0 0 100 133 V146 H140 V133 A32 32 0 0 0 120 76 Z" fill="rgba(255,255,255,0.2)" />
          <line x1="104" y1="160" x2="136" y2="160" />
          <line x1="120" y1="106" x2="120" y2="124" />
        </g>
      );
    default:
      return (
        <g>
          <Rays cx={120} cy={120} inner={34} outer={48} count={8} />
          <circle cx="120" cy="120" r="24" fill="#fff" />
        </g>
      );
  }
}

export function BadgeArt({
  id = 'default',
  rarity = 'Common',
  tier,
  size = 56,
  unlocked = true,
  className = '',
  label,
}) {
  const uid = useId().replace(/:/g, '');
  const resolvedTier = tier || RARITY_TO_TIER[rarity] || 'bronze';
  const [c1, c2] = unlocked ? TIER_COLORS[resolvedTier] || TIER_COLORS.bronze : ['#636366', '#3a3a3c'];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 240 240"
      width={size}
      height={size}
      role="img"
      aria-label={label || `${id} badge`}
      className={className}
      style={{
        display: 'block',
        flexShrink: 0,
        opacity: unlocked ? 1 : 0.72,
        filter: unlocked ? 'drop-shadow(0 6px 14px rgba(0,0,0,0.22))' : 'grayscale(0.6)',
      }}
    >
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
        <linearGradient id={`rim-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
        </linearGradient>
        <radialGradient id={`gloss-${uid}`} cx="32%" cy="22%" r="62%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Outer beveled ring */}
      <circle cx="120" cy="120" r="108" fill={`url(#bg-${uid})`} />
      <circle
        cx="120"
        cy="120"
        r="102"
        fill="none"
        stroke={`url(#rim-${uid})`}
        strokeWidth="6"
      />
      <circle
        cx="120"
        cy="120"
        r="86"
        fill="rgba(0,0,0,0.08)"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="3"
      />

      {/* Gloss highlight */}
      <circle cx="120" cy="120" r="104" fill={`url(#gloss-${uid})`} />

      {/* Center vector glyph */}
      <BadgeGlyph id={id} />
    </svg>
  );
}

export function MonthlyBadgeArt({
  monthShort = 'JAN',
  year = new Date().getFullYear(),
  size = 62,
  unlocked = true,
  className = '',
}) {
  const uid = useId().replace(/:/g, '');
  const [c1, c2] = unlocked ? ['#8f8dff', '#0a84ff'] : ['#636366', '#3a3a3c'];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 240 240"
      width={size}
      height={size}
      role="img"
      aria-label={`${monthShort} ${year} Monthly Badge`}
      className={className}
      style={{
        display: 'block',
        flexShrink: 0,
        opacity: unlocked ? 1 : 0.65,
        filter: unlocked ? 'drop-shadow(0 6px 14px rgba(10,132,255,0.28))' : 'grayscale(0.75)',
      }}
    >
      <defs>
        <linearGradient id={`mb-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
        <radialGradient id={`mgloss-${uid}`} cx="32%" cy="22%" r="64%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <polygon
        points="120,16 212,68 212,172 120,224 28,172 28,68"
        fill={`url(#mb-${uid})`}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <polygon
        points="120,34 194,76 194,164 120,206 46,164 46,76"
        fill="rgba(0,0,0,0.08)"
        stroke="rgba(255,255,255,0.32)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="120" cy="120" r="96" fill={`url(#mgloss-${uid})`} />
      <text
        x="120"
        y="116"
        textAnchor="middle"
        fill="#fff"
        fontSize="52"
        fontWeight="800"
        letterSpacing="2"
        fontFamily="-apple-system, Inter, sans-serif"
      >
        {monthShort}
      </text>
      <text
        x="120"
        y="156"
        textAnchor="middle"
        fill="rgba(255,255,255,0.88)"
        fontSize="28"
        fontWeight="700"
        fontFamily="-apple-system, Inter, sans-serif"
      >
        {year}
      </text>
    </svg>
  );
}

export default BadgeArt;
