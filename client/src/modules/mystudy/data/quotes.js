// Daily motivation quotes helper with deterministic day-index selection,
// custom quotes mixing, and optional free secondary API fallback.

import quotesData from './quotes.json' with { type: 'json' };
import { DEFAULT_TIMEZONE } from './dateUtils.js';
import { getDayIndex } from './wallpaperProviders.js';

export const BUNDLED_QUOTES = Array.isArray(quotesData) ? quotesData : [];

/**
 * Combines bundled 365+ quotes with user's custom quotes.
 */
export function getQuotePool(customQuotes = []) {
  const validCustom = (customQuotes || []).filter((q) => q && q.text && String(q.text).trim());
  if (!validCustom.length) return BUNDLED_QUOTES;
  return [...validCustom, ...BUNDLED_QUOTES];
}

/**
 * Deterministic daily quote selection by day index since 2024-01-01.
 * Same quote all day across reloads and devices.
 */
export function getDailyQuote({
  dateKey,
  timeZone = DEFAULT_TIMEZONE,
  customQuotes = [],
  offset = 0,
} = {}) {
  const pool = getQuotePool(customQuotes);
  if (!pool.length) {
    return {
      id: 'fallback-0',
      text: 'Small daily progress compounds into remarkable mastery.',
      author: 'Unknown',
    };
  }
  const idx = (getDayIndex(dateKey || new Date(), timeZone) + Math.max(0, offset)) % pool.length;
  return pool[idx];
}

/**
 * Optional secondary provider using a free public quote API with strict timeout
 * and automatic fallback to the bundled offline list.
 */
export async function fetchQuoteWithFallback({
  dateKey,
  timeZone = DEFAULT_TIMEZONE,
  customQuotes = [],
  useRemote = false,
  timeoutMs = 2500,
} = {}) {
  if (!useRemote || typeof fetch !== 'function') {
    return getDailyQuote({ dateKey, timeZone, customQuotes });
  }
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch('https://api.quotable.io/random?maxLength=150', {
      signal: controller?.signal,
    });
    if (!res.ok) throw new Error('Quote API unavailable');
    const data = await res.json();
    if (!data?.content) throw new Error('Empty quote payload');
    return {
      id: `remote-${data._id || Date.now()}`,
      text: String(data.content).trim(),
      author: data.author ? String(data.author).trim() : 'Unknown',
    };
  } catch {
    return getDailyQuote({ dateKey, timeZone, customQuotes });
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Renders a quote card over a wallpaper gradient/color onto a PNG download.
 */
export function downloadQuoteImage({ quote, wallpaper, filename = 'mystudy-quote.png' }) {
  if (typeof document === 'undefined' || !quote?.text) return false;
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Background gradient derived from wallpaper average color
  const base = wallpaper?.avgColor || '#1b2845';
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, '#090d16');
  grad.addColorStop(0.55, base);
  grad.addColorStop(1, '#101828');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle ambient glow
  const glow = ctx.createRadialGradient(800, 380, 40, 800, 380, 620);
  glow.addColorStop(0, 'rgba(255,255,255,0.12)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Wrap quote text
  ctx.fillStyle = '#f5f5f7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 500 54px Georgia, "Times New Roman", serif';

  const maxWidth = 1180;
  const words = `“${quote.text}”`.split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  const lineHeight = 76;
  const startY = 430 - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((l, i) => ctx.fillText(l, 800, startY + i * lineHeight));

  // Author
  ctx.fillStyle = 'rgba(245,245,247,0.78)';
  ctx.font = '600 24px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
  ctx.fillText(`— ${(quote.author || 'Unknown').toUpperCase()}`, 800, startY + lines.length * lineHeight + 36);

  // Subtle watermark
  ctx.fillStyle = 'rgba(245,245,247,0.42)';
  ctx.font = '500 18px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
  ctx.fillText('MyStudy · Daily Focus', 800, 830);

  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
  return true;
}
