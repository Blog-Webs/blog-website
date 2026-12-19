// Deterministic day-index wallpaper system with WallpaperProvider interface:
// - UnsplashProvider (via /api/wallpaper serverless proxy, keeps API key off client)
// - PexelsProvider (via /api/wallpaper?provider=pexels serverless proxy)
// - LocalProvider (14 curated procedural aurora/landscape backgrounds, works 100% offline)

import { DEFAULT_TIMEZONE, getLocalDateKey } from './dateUtils.js';

export const WALLPAPER_EPOCH_UTC_MS = Date.UTC(2024, 0, 1); // 2024-01-01
export const WALLPAPER_CACHE_PREFIX = 'mystudy_wallpaper_v2_';

export const WALLPAPER_CATEGORIES = [
  { id: 'mixed', label: 'Mixed' },
  { id: 'nature', label: 'Nature' },
  { id: 'space', label: 'Space' },
  { id: 'ocean', label: 'Ocean' },
  { id: 'architecture', label: 'Architecture' },
];

/**
 * Compute deterministic non-negative day index since 2024-01-01 in the given timezone.
 */
export function getDayIndex(date = new Date(), timeZone = DEFAULT_TIMEZONE) {
  const key = typeof date === 'string' ? date : getLocalDateKey(date, timeZone);
  const [y, m, d] = key.split('-').map(Number);
  const targetUtc = Date.UTC(y, m - 1, d);
  const diffDays = Math.floor((targetUtc - WALLPAPER_EPOCH_UTC_MS) / 86400000);
  return Math.max(0, diffDays);
}

/**
 * Milliseconds until next local midnight in the given timezone.
 */
export function msUntilNextMidnight(now = new Date(), timeZone = DEFAULT_TIMEZONE) {
  const todayKey = getLocalDateKey(now, timeZone);
  // Step forward in 30s/1m increments? Use exact UTC offset lookup safely:
  const dtf = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts = Object.fromEntries(dtf.formatToParts(now).map((p) => [p.type, p.value]));
  const h = Number(parts.hour === '24' ? 0 : parts.hour);
  const min = Number(parts.minute);
  const sec = Number(parts.second);
  const elapsedMs = ((h * 60 + min) * 60 + sec) * 1000 + now.getMilliseconds();
  const remaining = 86400000 - elapsedMs;
  // Guard against DST edge cases returning 0 or negative
  if (remaining > 1000 && todayKey) return remaining + 250;
  return 60000;
}

/**
 * 14 curated offline procedural "aurora & horizon" wallpapers.
 * Zero network bytes, instant first paint, high-contrast calm aesthetics.
 */
export const LOCAL_WALLPAPERS = [
  {
    id: 'local-alpine-dusk',
    title: 'Alpine Dusk',
    category: 'nature',
    avgColor: '#1b2845',
    gradient:
      'radial-gradient(ellipse at 20% 15%, rgba(88, 129, 255, 0.45), transparent 55%), radial-gradient(ellipse at 85% 25%, rgba(168, 85, 247, 0.35), transparent 55%), linear-gradient(160deg, #0d1321 0%, #1d2d44 48%, #3e5c76 100%)',
    photographer: 'HttpTechNex Studio',
    photographerUrl: '',
    photoUrl: '',
    provider: 'local',
  },
  {
    id: 'local-kyoto-mist',
    title: 'Kyoto Mist',
    category: 'nature',
    avgColor: '#1f3a3d',
    gradient:
      'radial-gradient(ellipse at 70% 18%, rgba(52, 211, 153, 0.36), transparent 52%), radial-gradient(ellipse at 22% 80%, rgba(14, 165, 233, 0.25), transparent 55%), linear-gradient(165deg, #0b1718 0%, #133133 50%, #1f4f46 100%)',
    photographer: 'HttpTechNex Studio',
    photographerUrl: '',
    photoUrl: '',
    provider: 'local',
  },
  {
    id: 'local-deep-cosmos',
    title: 'Deep Cosmos',
    category: 'space',
    avgColor: '#0e1026',
    gradient:
      'radial-gradient(ellipse at 30% 25%, rgba(99, 102, 241, 0.42), transparent 50%), radial-gradient(ellipse at 78% 72%, rgba(236, 72, 153, 0.26), transparent 52%), linear-gradient(150deg, #05060f 0%, #111536 52%, #1d153e 100%)',
    photographer: 'HttpTechNex Studio',
    photographerUrl: '',
    photoUrl: '',
    provider: 'local',
  },
  {
    id: 'local-nordic-fjord',
    title: 'Nordic Fjord',
    category: 'ocean',
    avgColor: '#102a43',
    gradient:
      'radial-gradient(ellipse at 25% 20%, rgba(56, 189, 248, 0.38), transparent 52%), radial-gradient(ellipse at 80% 80%, rgba(45, 212, 191, 0.28), transparent 55%), linear-gradient(170deg, #061423 0%, #0f2f4a 52%, #164e63 100%)',
    photographer: 'HttpTechNex Studio',
    photographerUrl: '',
    photoUrl: '',
    provider: 'local',
  },
  {
    id: 'local-desert-horizon',
    title: 'Warm Horizon',
    category: 'nature',
    avgColor: '#3b242c',
    gradient:
      'radial-gradient(ellipse at 75% 22%, rgba(251, 146, 60, 0.4), transparent 54%), radial-gradient(ellipse at 18% 78%, rgba(244, 63, 94, 0.26), transparent 58%), linear-gradient(165deg, #1b1116 0%, #3d212b 52%, #5c332d 100%)',
    photographer: 'HttpTechNex Studio',
    photographerUrl: '',
    photoUrl: '',
    provider: 'local',
  },
  {
    id: 'local-minimal-concrete',
    title: 'Minimal Atrium',
    category: 'architecture',
    avgColor: '#1e2430',
    gradient:
      'radial-gradient(ellipse at 60% 10%, rgba(148, 163, 184, 0.32), transparent 52%), radial-gradient(ellipse at 20% 90%, rgba(59, 130, 246, 0.22), transparent 55%), linear-gradient(160deg, #0b0e14 0%, #1c222e 55%, #2d3647 100%)',
    photographer: 'HttpTechNex Studio',
    photographerUrl: '',
    photoUrl: '',
    provider: 'local',
  },
  {
    id: 'local-aurora-borealis',
    title: 'Aurora Borealis',
    category: 'space',
    avgColor: '#0e2930',
    gradient:
      'radial-gradient(ellipse at 40% 18%, rgba(16, 185, 129, 0.42), transparent 50%), radial-gradient(ellipse at 72% 35%, rgba(59, 130, 246, 0.35), transparent 55%), linear-gradient(175deg, #040c10 0%, #0b242c 52%, #131c3d 100%)',
    photographer: 'HttpTechNex Studio',
    photographerUrl: '',
    photoUrl: '',
    provider: 'local',
  },
  {
    id: 'local-pacific-twilight',
    title: 'Pacific Twilight',
    category: 'ocean',
    avgColor: '#182542',
    gradient:
      'radial-gradient(ellipse at 50% 8%, rgba(56, 189, 248, 0.32), transparent 50%), radial-gradient(ellipse at 85% 75%, rgba(99, 102, 241, 0.34), transparent 55%), linear-gradient(180deg, #071226 0%, #142b52 58%, #1e3a5f 100%)',
    photographer: 'HttpTechNex Studio',
    photographerUrl: '',
    photoUrl: '',
    provider: 'local',
  },
  {
    id: 'local-glass-tower',
    title: 'Glass Pavilion',
    category: 'architecture',
    avgColor: '#232030',
    gradient:
      'radial-gradient(ellipse at 25% 18%, rgba(167, 139, 250, 0.32), transparent 52%), radial-gradient(ellipse at 82% 85%, rgba(56, 189, 248, 0.24), transparent 55%), linear-gradient(155deg, #0e0d14 0%, #201e30 55%, #2b3248 100%)',
    photographer: 'HttpTechNex Studio',
    photographerUrl: '',
    photoUrl: '',
    provider: 'local',
  },
  {
    id: 'local-forest-canopy',
    title: 'Forest Canopy',
    category: 'nature',
    avgColor: '#132a1e',
    gradient:
      'radial-gradient(ellipse at 30% 15%, rgba(74, 222, 128, 0.26), transparent 55%), radial-gradient(ellipse at 75% 70%, rgba(20, 184, 166, 0.24), transparent 55%), linear-gradient(165deg, #07130d 0%, #123022 52%, #1d4433 100%)',
    photographer: 'HttpTechNex Studio',
    photographerUrl: '',
    photoUrl: '',
    provider: 'local',
  },
  {
    id: 'local-nebula-veil',
    title: 'Nebula Veil',
    category: 'space',
    avgColor: '#23163b',
    gradient:
      'radial-gradient(ellipse at 20% 25%, rgba(192, 132, 252, 0.38), transparent 52%), radial-gradient(ellipse at 80% 30%, rgba(244, 114, 182, 0.28), transparent 55%), linear-gradient(160deg, #0b0614 0%, #21123d 55%, #172554 100%)',
    photographer: 'HttpTechNex Studio',
    photographerUrl: '',
    photoUrl: '',
    provider: 'local',
  },
  {
    id: 'local-arctic-tide',
    title: 'Arctic Tide',
    category: 'ocean',
    avgColor: '#102e3a',
    gradient:
      'radial-gradient(ellipse at 65% 20%, rgba(103, 232, 249, 0.32), transparent 55%), radial-gradient(ellipse at 20% 75%, rgba(59, 130, 246, 0.28), transparent 55%), linear-gradient(170deg, #06151c 0%, #103240 52%, #164e63 100%)',
    photographer: 'HttpTechNex Studio',
    photographerUrl: '',
    photoUrl: '',
    provider: 'local',
  },
  {
    id: 'local-brutalist-dawn',
    title: 'Monolith Dawn',
    category: 'architecture',
    avgColor: '#27272e',
    gradient:
      'radial-gradient(ellipse at 50% 15%, rgba(251, 191, 36, 0.22), transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(148, 163, 184, 0.2), transparent 55%), linear-gradient(165deg, #101014 0%, #222229 55%, #373742 100%)',
    photographer: 'HttpTechNex Studio',
    photographerUrl: '',
    photoUrl: '',
    provider: 'local',
  },
  {
    id: 'local-blue-hour',
    title: 'Blue Hour',
    category: 'space',
    avgColor: '#101d3b',
    gradient:
      'radial-gradient(ellipse at 45% 20%, rgba(96, 165, 250, 0.38), transparent 52%), radial-gradient(ellipse at 20% 80%, rgba(129, 140, 248, 0.28), transparent 56%), linear-gradient(155deg, #050a18 0%, #0f1f42 52%, #1e3a8a 100%)',
    photographer: 'HttpTechNex Studio',
    photographerUrl: '',
    photoUrl: '',
    provider: 'local',
  },
];

function filterByCategory(list, category) {
  if (!category || category === 'mixed') return list;
  const filtered = list.filter((item) => item.category === category);
  return filtered.length ? filtered : list;
}

/**
 * LocalProvider — deterministic offline procedural wallpapers.
 */
export const LocalProvider = {
  id: 'local',
  async getDaily({ dateKey, category = 'mixed', skipOffset = 0 }) {
    const pool = filterByCategory(LOCAL_WALLPAPERS, category);
    const index = (getDayIndex(dateKey) + Math.max(0, skipOffset)) % pool.length;
    return pool[index];
  },
};

function createProxyProvider(providerId) {
  return {
    id: providerId,
    async getDaily({ dateKey, category = 'mixed', skipOffset = 0, width = 1920, signal }) {
      const idx = getDayIndex(dateKey) + Math.max(0, skipOffset);
      const params = new URLSearchParams({
        provider: providerId,
        category,
        dayIndex: String(idx),
        w: String(Math.min(2560, Math.max(640, Math.round(width)))),
      });
      const res = await fetch(`/api/wallpaper?${params.toString()}`, { signal });
      if (!res.ok) throw new Error(`Wallpaper proxy returned ${res.status}`);
      const data = await res.json();
      if (!data?.url) throw new Error('Wallpaper proxy missing url');
      return {
        id: data.id || `${providerId}-${idx}`,
        title: data.title || 'Daily Wallpaper',
        category: data.category || category,
        url: data.url,
        thumbUrl: data.thumbUrl || data.url,
        avgColor: data.avgColor || '#1b2845',
        photographer: data.photographer || '',
        photographerUrl: data.photographerUrl || '',
        photoUrl: data.photoUrl || '',
        downloadLocation: data.downloadLocation || '',
        provider: providerId,
      };
    },
  };
}

export const UnsplashProvider = createProxyProvider('unsplash');
export const PexelsProvider = createProxyProvider('pexels');

/**
 * Fetches today's wallpaper with localStorage caching and automatic silent fallback
 * to LocalProvider if API fails or user is offline.
 */
export async function resolveDailyWallpaper({
  dateKey,
  category = 'mixed',
  skipOffset = 0,
  provider = UnsplashProvider,
  fallbackProvider = LocalProvider,
  width = 1920,
  signal,
  storage,
}) {
  const cacheKey = `${WALLPAPER_CACHE_PREFIX}${provider.id}_${category}_${dateKey}_${skipOffset}`;
  const store = storage || (typeof window !== 'undefined' ? window.localStorage : null);

  if (store) {
    try {
      const cached = store.getItem(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch {
      // Ignore corrupt cache
    }
  }

  try {
    const wp = await provider.getDaily({ dateKey, category, skipOffset, width, signal });
    if (store && wp) {
      try {
        store.setItem(cacheKey, JSON.stringify(wp));
      } catch {
        // Ignore quota errors
      }
    }
    return wp;
  } catch {
    return fallbackProvider.getDaily({ dateKey, category, skipOffset, width, signal });
  }
}

/**
 * Triggers Unsplash download tracking endpoint via our proxy when displayed.
 */
export function notifyWallpaperDisplayed(wallpaper) {
  if (!wallpaper?.downloadLocation || wallpaper.provider !== 'unsplash') return;
  try {
    fetch(`/api/wallpaper?action=download&target=${encodeURIComponent(wallpaper.downloadLocation)}`, {
      method: 'POST',
    }).catch(() => {});
  } catch {
    // Silent best-effort tracking
  }
}
