// In-browser Canvas PNG generator for MyStudy badge & profile share cards (zero paid services).

const TIER_GRAD = {
  bronze: ['#f4b98a', '#b9713f'],
  silver: ['#cfd4df', '#808aa0'],
  gold: ['#ffd766', '#ef9410'],
  special: ['#8f8dff', '#0a84ff'],
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Draws a shareable badge PNG onto a canvas and returns a Blob (and dataUrl).
 * Supports 'square' (1080x1080) for Instagram/WhatsApp and 'landscape' (1200x630) for LinkedIn/X.
 */
export async function renderBadgeShareCanvas({
  title = '30-Day Discipline',
  subtitle = 'Earned on MyStudy',
  tier = 'gold',
  dateLabel = '',
  ownerName = '',
  shareUrl = 'httptechnex.online/mystudy',
  format = 'square', // 'square' | 'landscape'
  theme = 'dark', // 'dark' | 'light'
  isMonthly = false,
  monthShort = '',
  yearLabel = '',
}) {
  const isSquare = format === 'square';
  const W = isSquare ? 1080 : 1200;
  const H = isSquare ? 1080 : 630;
  const isDark = theme === 'dark';

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  if (isDark) {
    bg.addColorStop(0, '#09090b');
    bg.addColorStop(0.55, '#111827');
    bg.addColorStop(1, '#1e1b4b');
  } else {
    bg.addColorStop(0, '#f5f5f7');
    bg.addColorStop(0.55, '#eef2ff');
    bg.addColorStop(1, '#e0f2fe');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Soft ambient glow behind medallion
  const [c1, c2] = TIER_GRAD[tier] || TIER_GRAD.gold;
  const cx = isSquare ? W / 2 : 310;
  const cy = isSquare ? 410 : H / 2;
  const glow = ctx.createRadialGradient(cx, cy, 40, cx, cy, isSquare ? 360 : 280);
  glow.addColorStop(0, isDark ? `${c1}44` : `${c1}55`);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Glass card frame
  const pad = isSquare ? 64 : 48;
  roundRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 42);
  ctx.fillStyle = isDark ? 'rgba(28, 28, 30, 0.72)' : 'rgba(255, 255, 255, 0.78)';
  ctx.fill();
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Medallion badge artwork
  const r = isSquare ? 155 : 138;
  const medGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  medGrad.addColorStop(0, c1);
  medGrad.addColorStop(1, c2);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = medGrad;
  ctx.fill();

  // Inner ring
  ctx.beginPath();
  ctx.arc(cx, cy, r - 18, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Gloss overlay
  const gloss = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, 10, cx, cy, r);
  gloss.addColorStop(0, 'rgba(255,255,255,0.45)');
  gloss.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = gloss;
  ctx.fill();

  // Center emblem text
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (isMonthly && monthShort) {
    ctx.font = '800 66px -apple-system, Inter, Segoe UI, sans-serif';
    ctx.fillText(monthShort.toUpperCase(), cx, cy - 18);
    ctx.font = '600 32px -apple-system, Inter, Segoe UI, sans-serif';
    ctx.globalAlpha = 0.9;
    ctx.fillText(String(yearLabel || ''), cx, cy + 40);
    ctx.globalAlpha = 1;
  } else {
    ctx.font = '800 72px -apple-system, Inter, Segoe UI, sans-serif';
    ctx.fillText('★', cx, cy + 4);
  }

  // Copy typography
  const textX = isSquare ? W / 2 : 520;
  ctx.textAlign = isSquare ? 'center' : 'left';
  ctx.textBaseline = 'alphabetic';

  // Brand tag
  ctx.font = '700 24px -apple-system, Inter, Segoe UI, sans-serif';
  ctx.fillStyle = isDark ? '#60a5fa' : '#0071e3';
  ctx.fillText('MYSTUDY ACHIEVEMENT', textX, isSquare ? 150 : 185);

  // Main title
  ctx.font = `800 ${isSquare ? 64 : 56}px -apple-system, Inter, Segoe UI, sans-serif`;
  ctx.fillStyle = isDark ? '#f5f5f7' : '#1d1d1f';
  ctx.fillText(title, textX, isSquare ? 680 : 280, isSquare ? W - 200 : 580);

  // Subtitle / description
  ctx.font = `500 ${isSquare ? 30 : 26}px -apple-system, Inter, Segoe UI, sans-serif`;
  ctx.fillStyle = isDark ? '#a1a1a6' : '#6e6e73';
  ctx.fillText(subtitle, textX, isSquare ? 738 : 334, isSquare ? W - 220 : 560);

  // Earned metadata
  const metaLine = [ownerName ? `Earned by ${ownerName}` : '', dateLabel ? `on ${dateLabel}` : '']
    .filter(Boolean)
    .join(' ');
  if (metaLine) {
    ctx.font = `600 ${isSquare ? 28 : 24}px -apple-system, Inter, Segoe UI, sans-serif`;
    ctx.fillStyle = c1;
    ctx.fillText(metaLine, textX, isSquare ? 810 : 400, isSquare ? W - 220 : 560);
  }

  // Footer link
  ctx.font = '600 22px -apple-system, Inter, Segoe UI, sans-serif';
  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.52)' : 'rgba(0,0,0,0.45)';
  ctx.fillText(shareUrl.replace(/^https?:\/\//, ''), textX, isSquare ? H - 115 : H - 110);

  return canvas;
}

export function canvasToBlob(canvas) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

export function triggerPngDownload(canvas, filename = 'mystudy-badge.png') {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
