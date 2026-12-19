import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/**
 * Ultra-light, very slow ambient snowfall layer for /mystudy.
 * - Uses a tiny DPR-aware canvas (zero React re-renders, 60fps calm drift)
 * - Only ~30 soft translucent flakes, falling very slowly (0.15 - 0.42 px/frame)
 * - pointer-events: none, aria-hidden="true"
 * - Automatically pauses when tab is hidden or prefers-reduced-motion is enabled
 */
export function AmbientSnowfall({ enabled = true, overWallpaper = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let running = !document.hidden;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const flakeCount = width < 768 ? 18 : 30;
    const flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.0 + Math.random() * 1.9, // tiny delicate flakes
      speedY: 0.14 + Math.random() * 0.28, // very slow fall
      driftAmp: 0.12 + Math.random() * 0.2,
      driftFreq: 0.002 + Math.random() * 0.003,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.16 + Math.random() * 0.28, // very light opacity
    }));

    let tick = 0;

    const draw = () => {
      if (!running) return;
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speedY;
        f.x += Math.sin(tick * f.driftFreq + f.phase) * f.driftAmp;

        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = overWallpaper
          ? `rgba(255, 255, 255, ${f.alpha})`
          : `rgba(148, 163, 184, ${f.alpha * 0.7})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      running = !document.hidden;
      if (running) {
        rafId = window.requestAnimationFrame(draw);
      } else {
        window.cancelAnimationFrame(rafId);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    rafId = window.requestAnimationFrame(draw);

    return () => {
      running = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled, overWallpaper]);

  if (!enabled) return null;

  const canvasEl = (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-screen h-[100dvh] pointer-events-none"
      style={{ zIndex: 1 }}
    />
  );

  const portalTarget =
    typeof document !== 'undefined'
      ? document.getElementById('ms-wallpaper-root') || null
      : null;

  return portalTarget ? createPortal(canvasEl, portalTarget) : canvasEl;
}

export default AmbientSnowfall;
