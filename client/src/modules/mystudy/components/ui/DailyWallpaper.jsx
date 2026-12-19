import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, Heart, RefreshCw } from 'lucide-react';
import {
  LocalProvider,
  msUntilNextMidnight,
  notifyWallpaperDisplayed,
  PexelsProvider,
  resolveDailyWallpaper,
  UnsplashProvider,
} from '../../data/wallpaperProviders';
import { addDays, getLocalDateKey } from '../../data/dateUtils';

const PROVIDER_MAP = {
  unsplash: UnsplashProvider,
  pexels: PexelsProvider,
  local: LocalProvider,
};

/**
 * Full-bleed Momentum-style daily wallpaper layer behind /mystudy.
 * Features:
 * - Instant dominant-color / procedural gradient placeholder (zero layout shift)
 * - Lazy preload & smooth ~800ms crossfade on image load or midnight rollover
 * - Desktop-only subtle mouse parallax (max ~8px), disabled for touch & reduced-motion
 * - Adaptive dark gradient scrim for 4.5:1+ text readability
 * - Required attribution pill (bottom-left) when Unsplash/Pexels photo is displayed
 */
export function DailyWallpaper({
  settings,
  onWallpaperResolved,
  onSkip,
  onToggleFavourite,
  isFavourite = false,
  showControls = true,
}) {
  const enabled = settings?.enabled !== false;
  const category = settings?.category || 'mixed';
  const dim = typeof settings?.dim === 'number' ? settings.dim : 0.42;
  const blur = typeof settings?.blur === 'number' ? settings.blur : 0;
  const providerId = settings?.provider || 'unsplash';
  const skipOffset = settings?.skipOffset || 0;
  const lockedWallpaper = settings?.mode === 'locked' ? settings?.lockedWallpaper : null;
  const timeZone = settings?.timezone || 'Asia/Kolkata';

  const [dateKey, setDateKey] = useState(() => getLocalDateKey(new Date(), timeZone));
  const [wallpaper, setWallpaper] = useState(null);
  const [loadedUrl, setLoadedUrl] = useState('');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  // Detect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Midnight rollover timer (crossfades to new wallpaper without reload)
  useEffect(() => {
    let timer;
    const schedule = () => {
      const waitMs = msUntilNextMidnight(new Date(), timeZone);
      timer = window.setTimeout(() => {
        setDateKey(getLocalDateKey(new Date(), timeZone));
        schedule();
      }, waitMs);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [timeZone]);

  // Resolve today's wallpaper (cached, falls back silently to LocalProvider)
  useEffect(() => {
    if (!enabled) return;
    if (lockedWallpaper) {
      setWallpaper(lockedWallpaper);
      onWallpaperResolved?.(lockedWallpaper);
      return;
    }

    const controller = new AbortController();
    const width =
      typeof window !== 'undefined'
        ? Math.min(2560, Math.round(window.innerWidth * Math.min(window.devicePixelRatio || 1, 2)))
        : 1920;

    resolveDailyWallpaper({
      dateKey,
      category,
      skipOffset: skipOffset + 1,
      provider: PROVIDER_MAP[providerId] || UnsplashProvider,
      fallbackProvider: LocalProvider,
      width,
      signal: controller.signal,
    }).then((wp) => {
      if (controller.signal.aborted || !wp) return;
      setWallpaper(wp);
      onWallpaperResolved?.(wp);
      notifyWallpaperDisplayed(wp);

      if (wp.url) {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (!controller.signal.aborted) setLoadedUrl(wp.url);
        };
        img.onerror = () => {
          if (!controller.signal.aborted) setLoadedUrl('');
        };
        img.src = wp.url;
      } else {
        setLoadedUrl('');
      }
    });

    return () => controller.abort();
  }, [enabled, dateKey, category, skipOffset, providerId, lockedWallpaper, onWallpaperResolved]);

  // Preload tomorrow's wallpaper after 11pm if fast connection and data saver is off
  useEffect(() => {
    if (!enabled || lockedWallpaper) return;
    const now = new Date();
    if (now.getHours() < 23) return;
    const conn = navigator?.connection;
    if (conn?.saveData || (conn?.effectiveType && /2g|slow-2g/.test(conn.effectiveType))) return;

    const tomorrowKey = addDays(dateKey, 1);
    const id = window.setTimeout(() => {
      resolveDailyWallpaper({
        dateKey: tomorrowKey,
        category,
        skipOffset: 0,
        provider: PROVIDER_MAP[providerId] || UnsplashProvider,
        fallbackProvider: LocalProvider,
        width: 1600,
      }).catch(() => {});
    }, 3000);
    return () => window.clearTimeout(id);
  }, [enabled, dateKey, category, providerId, lockedWallpaper]);

  // Subtle mouse parallax on desktop pointer devices (max ~8px)
  useEffect(() => {
    if (!enabled || reducedMotion || typeof window === 'undefined') return;
    const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return;

    let raf = 0;
    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 16; // -8..+8px
        const ny = (e.clientY / window.innerHeight - 0.5) * 16;
        setParallax({ x: -nx, y: -ny });
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [enabled, reducedMotion]);

  if (!enabled || !wallpaper) return null;

  const bgFallback = wallpaper.gradient || wallpaper.avgColor || '#101828';
  const showPhoto = Boolean(loadedUrl && loadedUrl === wallpaper.url);
  const portalTarget =
    typeof document !== 'undefined'
      ? document.getElementById('ms-wallpaper-root') || document.body
      : null;

  const wallpaperLayer = (
    <div
      aria-hidden="true"
      className="fixed inset-0 w-screen h-[100dvh] pointer-events-none overflow-hidden"
      style={{ zIndex: 0 }}
    >
      {/* Instant dominant-color / procedural gradient placeholder */}
      <div
        className="absolute inset-[-16px]"
        style={{
          background: bgFallback,
          transform: reducedMotion ? 'none' : `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.04)`,
          transition: reducedMotion ? 'none' : 'transform 260ms ease-out, background 800ms ease',
          filter: blur > 0 ? `blur(${blur}px)` : undefined,
        }}
      />

      {/* Remote photo with smooth crossfade */}
      {wallpaper.url && (
        <img
          src={wallpaper.url}
          alt=""
          decoding="async"
          loading="eager"
          className="absolute inset-[-16px] w-[calc(100%+32px)] h-[calc(100%+32px)] object-cover"
          style={{
            opacity: showPhoto ? 1 : 0,
            transform: reducedMotion ? 'none' : `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.04)`,
            transition: reducedMotion
              ? 'none'
              : 'opacity 800ms ease, transform 260ms ease-out',
            filter: blur > 0 ? `blur(${blur}px)` : undefined,
          }}
        />
      )}

      {/* Adaptive top/bottom dark scrim for >=4.5:1 contrast */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, rgba(0,0,0,${Math.min(0.82, dim + 0.14)}) 0%, rgba(0,0,0,${dim * 0.72}) 45%, rgba(0,0,0,${Math.min(0.86, dim + 0.18)}) 100%)`,
        }}
      />
    </div>
  );

  return (
    <>
      {portalTarget ? createPortal(wallpaperLayer, portalTarget) : wallpaperLayer}

      {/* Bottom-left attribution & quick wallpaper actions (in normal flow at dashboard bottom) */}
      {showControls && (
        <div
          className="flex items-center justify-center gap-2 pt-2 pb-4"
          style={{ fontSize: '12px' }}
        >
          <span
            className="ms-glass inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full"
            style={{ color: 'rgba(255,255,255,0.88)' }}
          >
            {wallpaper.provider === 'unsplash' && wallpaper.photographer ? (
              <>
                <span>Photo by</span>
                <a
                  href={wallpaper.photographerUrl || wallpaper.photoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 font-medium hover:text-white inline-flex items-center gap-0.5"
                >
                  {wallpaper.photographer}
                  <ExternalLink size={10} />
                </a>
                <span>on</span>
                <a
                  href={wallpaper.photoUrl || 'https://unsplash.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 font-medium hover:text-white"
                >
                  Unsplash
                </a>
              </>
            ) : wallpaper.provider === 'pexels' && wallpaper.photographer ? (
              <>
                <span>Photo by</span>
                <a
                  href={wallpaper.photographerUrl || wallpaper.photoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 font-medium hover:text-white"
                >
                  {wallpaper.photographer}
                </a>
                <span>on Pexels</span>
              </>
            ) : (
              <span>{wallpaper.title || 'Ambient Horizon'}</span>
            )}
          </span>

          {onSkip && (
            <button
              type="button"
              onClick={onSkip}
              title="Skip today's wallpaper"
              aria-label="Skip today's wallpaper"
              className="ms-glass w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
              style={{ color: 'rgba(255,255,255,0.88)' }}
            >
              <RefreshCw size={13} />
            </button>
          )}
          {onToggleFavourite && (
            <button
              type="button"
              onClick={() => onToggleFavourite(wallpaper)}
              title={isFavourite ? 'Remove from favourite wallpapers' : 'Favourite this wallpaper'}
              aria-label={isFavourite ? 'Remove from favourite wallpapers' : 'Favourite this wallpaper'}
              className="ms-glass w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
              style={{ color: isFavourite ? '#ff375f' : 'rgba(255,255,255,0.88)' }}
            >
              <Heart size={13} fill={isFavourite ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>
      )}
    </>
  );
}

export default DailyWallpaper;
