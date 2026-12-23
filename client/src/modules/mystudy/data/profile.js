// Profile helpers: username/URL validation, badge tiers, presets, and PNG card exporter.

export const RESERVED_USERNAMES = new Set([
  'admin', 'api', 'auth', 'blog', 'blogs', 'contact', 'courses', 'drive',
  'httptechnex', 'learn', 'login', 'logout', 'mystudy', 'notes', 'portfolio',
  'profile', 'public', 'settings', 'signup', 'studentos', 'u', 'www',
]);

export const PRESET_AVATARS = [
  { id: 'panda', label: 'Panda', emoji: '🐼', bg: 'linear-gradient(135deg, #0ea5e9, #6366f1)' },
  { id: 'rocket', label: 'Rocket', emoji: '🚀', bg: 'linear-gradient(135deg, #f97316, #ec4899)' },
  { id: 'brain', label: 'Brain', emoji: '🧠', bg: 'linear-gradient(135deg, #8b5cf6, #06b6d4)' },
  { id: 'flame', label: 'Flame', emoji: '🔥', bg: 'linear-gradient(135deg, #ef4444, #f59e0b)' },
  { id: 'grad', label: 'Scholar', emoji: '🎓', bg: 'linear-gradient(135deg, #10b981, #0ea5e9)' },
  { id: 'laptop', label: 'Builder', emoji: '💻', bg: 'linear-gradient(135deg, #334155, #0f172a)' },
];

export const DEFAULT_PROFILE = {
  username: '',
  displayName: '',
  bio: '',
  location: '',
  avatarType: 'preset', // 'preset' | 'upload'
  avatarPreset: 'panda',
  avatarDataUrl: '',
  links: { github: '', linkedin: '', portfolio: '' },
  pinnedBadgeIds: [],
  isPublic: false,
  allowIndexing: false,
  publicFields: {
    avatar: true,
    name: true,
    bio: true,
    badges: true,
    heatmap: true,
    courses: true,
  },
  joinedAt: '',
};

/**
 * Maps badge rarity from goals.js registry to display tier.
 */
export function getBadgeTier(rarity = 'Common') {
  switch (rarity) {
    case 'Legendary':
      return { id: 'special', label: 'Special', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.16)' };
    case 'Epic':
      return { id: 'gold', label: 'Gold', color: '#eab308', bg: 'rgba(234, 179, 8, 0.16)' };
    case 'Rare':
      return { id: 'silver', label: 'Silver', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)' };
    default:
      return { id: 'bronze', label: 'Bronze', color: '#cd7f32', bg: 'rgba(205, 127, 50, 0.16)' };
  }
}

/**
 * Validates username format (lowercase letters, digits, underscores; 3-24 chars).
 */
export function validateUsername(raw = '') {
  const value = String(raw || '').trim().toLowerCase();
  if (!value) return { ok: true, value: '', error: '' };
  if (value.length < 3) {
    return { ok: false, value, error: 'Username must be at least 3 characters.' };
  }
  if (value.length > 24) {
    return { ok: false, value, error: 'Username must be 24 characters or fewer.' };
  }
  if (!/^[a-z0-9_]+$/.test(value)) {
    return { ok: false, value, error: 'Only lowercase letters, numbers, and underscores are allowed.' };
  }
  if (RESERVED_USERNAMES.has(value)) {
    return { ok: false, value, error: 'That username is reserved.' };
  }
  return { ok: true, value, error: '' };
}

/**
 * Validates optional external link URL (http/https only).
 */
export function validateUrl(raw = '') {
  const value = String(raw || '').trim();
  if (!value) return { ok: true, value: '' };
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { ok: false, value, error: 'URL must start with https:// or http://' };
    }
    return { ok: true, value: parsed.toString() };
  } catch {
    return { ok: false, value, error: 'Enter a valid URL (e.g. https://github.com/you).' };
  }
}

/**
 * Compresses an uploaded image file to a small square WebP/JPEG data URL (max 256x256).
 */
export function compressAvatarFile(file, size = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Exports a shareable 1200x630 PNG profile summary card (LinkedIn / portfolio ready).
 */
export function exportProfileCardPng({
  displayName = 'Scholar',
  username = '',
  bio = '',
  streak = 0,
  longestStreak = 0,
  totalHours = 0,
  unlockedBadges = 0,
  totalBadges = 15,
  topicsCompleted = 0,
}) {
  if (typeof document === 'undefined') return false;
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Deep Apple-inspired gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, 1200, 630);
  bg.addColorStop(0, '#0b1020');
  bg.addColorStop(0.55, '#111827');
  bg.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 630);

  // Accent glow
  const glow = ctx.createRadialGradient(960, 140, 40, 960, 140, 420);
  glow.addColorStop(0, 'rgba(99, 102, 241, 0.35)');
  glow.addColorStop(1, 'rgba(99, 102, 241, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, 630);

  // Card border
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 44, 1112, 542);

  // Name & handle
  ctx.fillStyle = '#f5f5f7';
  ctx.font = '700 54px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
  ctx.fillText(displayName.slice(0, 28), 88, 160);

  if (username) {
    ctx.fillStyle = '#818cf8';
    ctx.font = '600 26px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
    ctx.fillText(`@${username}`, 88, 206);
  }

  if (bio) {
    ctx.fillStyle = '#a1a1a6';
    ctx.font = '400 24px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
    ctx.fillText(bio.slice(0, 68), 88, 260);
  }

  // Stat cards
  const metrics = [
    { label: 'BADGES EARNED', value: `${unlockedBadges}/${totalBadges}`, color: '#f59e0b' },
    { label: 'CURRENT STREAK', value: `${streak}d`, color: '#fb923c' },
    { label: 'MAX STREAK', value: `${longestStreak}d`, color: '#34d399' },
    { label: 'STUDY TIME', value: `${totalHours}h`, color: '#38bdf8' },
    { label: 'LESSONS DONE', value: `${topicsCompleted}`, color: '#a78bfa' },
  ];

  metrics.forEach((m, i) => {
    const x = 88 + i * 208;
    const y = 340;
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(x, y, 190, 150);
    ctx.fillStyle = m.color;
    ctx.font = '700 42px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
    ctx.fillText(m.value, x + 22, y + 76);
    ctx.fillStyle = '#a1a1a6';
    ctx.font = '600 13px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
    ctx.fillText(m.label, x + 22, y + 114);
  });

  // Brand footer
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = '600 20px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
  ctx.fillText('MyStudy · HttpTechNex', 88, 548);

  const link = document.createElement('a');
  link.download = `mystudy-profile-${username || 'card'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  return true;
}
