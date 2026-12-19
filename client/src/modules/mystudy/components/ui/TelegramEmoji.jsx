import React, { useMemo, useState, useEffect } from 'react';

const TG_BASE = 'https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Telegram-Animated-Emojis@main/';
const FLUENT_BASE = 'https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@master/';

/**
 * Verified mapping to real Telegram Animated Emojis (WebP) and
 * 3D Animated Fluent Emojis (APNG) for complete coverage of /mystudy icons.
 * Keyed by normalized emoji string (FE0F variation selector stripped).
 */
const TELEGRAM_ANIMATED_MAP = {
  // Real Telegram Animated WebP
  '🔥': TG_BASE + 'Animals%20and%20Nature/Fire.webp',
  '⚡': TG_BASE + 'Animals%20and%20Nature/High%20Voltage.webp',
  '☕': TG_BASE + 'Food%20and%20Drink/Hot%20Beverage.webp',
  '☁': TG_BASE + 'Animals%20and%20Nature/Cloud.webp',
  '🐳': TG_BASE + 'Animals%20and%20Nature/Spouting%20Whale.webp',
  '📚': TG_BASE + 'Objects/Books.webp',
  '🚀': TG_BASE + 'Travel%20and%20Places/Rocket.webp',
  '🔐': TG_BASE + 'Objects/Locked%20With%20Key.webp',
  '📊': TG_BASE + 'Objects/Bar%20Chart.webp',
  '💡': TG_BASE + 'Objects/Light%20Bulb.webp',
  '🏆': TG_BASE + 'Activity/Trophy.webp',
  '👑': TG_BASE + 'Objects/Crown.webp',
  '⏳': TG_BASE + 'Objects/Hourglass%20Not%20Done.webp',
  '✅': TG_BASE + 'Symbols/Check%20Mark%20Button.webp',
  '🎓': TG_BASE + 'Objects/Graduation%20Cap.webp',
  '📝': TG_BASE + 'Objects/Memo.webp',
  '💻': TG_BASE + 'Objects/Laptop.webp',
  '✨': TG_BASE + 'Activity/Sparkles.webp',
  '🐼': TG_BASE + 'Animals%20and%20Nature/Panda.webp',

  // 3D Animated Fluent Emojis (APNG) for icons not in Telegram repo
  '🌐': FLUENT_BASE + 'Emojis/Travel%20and%20places/Globe%20with%20Meridians.png',
  '⚛': FLUENT_BASE + 'Emojis/Symbols/Atom%20Symbol.png',
  '🧠': FLUENT_BASE + 'Emojis/Hand%20gestures/Brain.png',
  '🗄': FLUENT_BASE + 'Emojis/Objects/File%20Cabinet.png',
  '🎯': FLUENT_BASE + 'Emojis/Activities/Bullseye.png',
  '🛠': FLUENT_BASE + 'Emojis/Objects/Hammer%20and%20Wrench.png',
  '⏱': FLUENT_BASE + 'Emojis/Travel%20and%20places/Stopwatch.png',
  '🃏': FLUENT_BASE + 'Emojis/Activities/Joker.png',
};

function normalizeEmoji(emoji) {
  if (!emoji || typeof emoji !== 'string') return '';
  return emoji.replace(/\uFE0F/g, '');
}

/**
 * Convert a Unicode emoji string to hex codepoint string separated by underscores.
 */
export function emojiToCodepoint(emoji, stripFe0f = true) {
  if (!emoji || typeof emoji !== 'string') return '';
  const points = [];
  for (const ch of emoji) {
    const cp = ch.codePointAt(0);
    if (cp === undefined) continue;
    if (stripFe0f && cp === 0xfe0f) continue;
    points.push(cp.toString(16));
  }
  return points.join('_');
}

function getPrefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Authentic Telegram Animated Emoji renderer (WebP / 3D APNG)
 * with graceful fallback to Google Noto Animated WebP -> Noto SVG -> native Unicode.
 *
 * Props:
 * - char: emoji string (e.g. "🔥", "🏆", "🚀")
 * - size: pixel size (default 28)
 * - animated: defaults to true (still respects prefers-reduced-motion)
 * - label: optional accessible label (otherwise aria-hidden)
 * - interactive: gentle spring pop on hover
 */
export function TelegramEmoji({
  char,
  size = 28,
  animated = true,
  label,
  interactive = true,
  className = '',
  style,
}) {
  const [stage, setStage] = useState(0);
  const reducedMotion = useMemo(() => getPrefersReducedMotion(), []);

  useEffect(() => {
    setStage(0);
  }, [char, animated]);

  const normalized = useMemo(() => normalizeEmoji(char), [char]);
  const codepoint = useMemo(() => emojiToCodepoint(char, true), [char]);
  const useAnimated = animated && !reducedMotion;

  const sources = useMemo(() => {
    if (!normalized) return [];
    const list = [];
    const mapped = TELEGRAM_ANIMATED_MAP[normalized];
    if (mapped) {
      list.push(mapped);
    }
    if (codepoint) {
      if (useAnimated) {
        list.push(`https://fonts.gstatic.com/s/e/notoemoji/latest/${codepoint}/512.webp`);
      }
      list.push(`https://cdn.jsdelivr.net/gh/googlefonts/noto-emoji@main/svg/emoji_u${codepoint}.svg`);
    }
    return list;
  }, [normalized, codepoint, useAnimated]);

  const currentSrc = sources[stage];
  const dim = typeof size === 'number' ? `${size}px` : size;

  if (!char) return null;

  // Fallback to native emoji glyph if offline or all CDNs fail
  if (!currentSrc) {
    return (
      <span
        className={`ms-tg-emoji ms-tg-emoji--native ${interactive ? 'ms-tg-emoji--pop' : ''} ${className}`}
        style={{
          fontSize: typeof size === 'number' ? `${Math.round(size * 0.88)}px` : size,
          width: dim,
          height: dim,
          ...style,
        }}
        role={label ? 'img' : undefined}
        aria-label={label || undefined}
        aria-hidden={label ? undefined : true}
      >
        {char}
      </span>
    );
  }

  return (
    <span
      className={`ms-tg-emoji ${interactive ? 'ms-tg-emoji--pop' : ''} ${className}`}
      style={{ width: dim, height: dim, ...style }}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <img
        src={currentSrc}
        alt={label || ''}
        width={typeof size === 'number' ? size : undefined}
        height={typeof size === 'number' ? size : undefined}
        loading="lazy"
        decoding="async"
        draggable={false}
        onError={() => setStage((s) => s + 1)}
        style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
      />
    </span>
  );
}
