import React, { useEffect, useState } from 'react';
import { getGreeting } from '../../data/dateUtils';
import PandaMascot from './PandaMascot';

/**
 * Momentum-style live clock + greeting hero with the animated panda mascot
 * peeking above the user's name. Nothing sits above the clock.
 */
export function GreetingClock({
  firstName = 'Scholar',
  timeZone = 'Asia/Kolkata',
  focusText = '',
  onSaveFocus,
  overWallpaper = false,
}) {
  const [now, setNow] = useState(() => new Date());
  const [draft, setDraft] = useState(focusText || '');

  useEffect(() => {
    setDraft(focusText || '');
  }, [focusText]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const timeString = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);

  const greeting = getGreeting(timeZone);

  const handleFocusSubmit = (e) => {
    e.preventDefault();
    onSaveFocus?.(draft.trim());
  };

  return (
    <div className="relative text-center flex flex-col items-center gap-3 pt-4 sm:pt-8 pb-2">
      {/* Big Centred Clock */}
      <div
        className="font-bold tracking-tight leading-none ms-tabular select-none"
        style={{
          fontSize: 'clamp(52px, 9vw, 96px)',
          color: overWallpaper ? '#ffffff' : 'var(--text)',
          textShadow: overWallpaper ? '0 6px 28px rgba(0,0,0,0.38)' : 'none',
        }}
      >
        {timeString}
      </div>

      {/* Greeting + Name (no rounded pill) + Small Animated Panda */}
      <h1
        className="ms-greeting mt-10 sm:mt-12"
        style={{
          fontSize: 'clamp(28px, 4.4vw, 48px)',
          color: overWallpaper ? '#f5f5f7' : 'var(--text)',
          textShadow: overWallpaper ? '0 2px 16px rgba(0,0,0,0.4)' : 'none',
        }}
      >
        <span className={overWallpaper ? '' : 'ms-hero-gradient'}>{greeting},</span>
        <span className="ms-greeting-name">
          <span className={`relative z-10 ${overWallpaper ? '' : 'ms-hero-gradient'}`}>
            {firstName}.
          </span>
          <PandaMascot firstName={firstName} />
        </span>
      </h1>

      {/* Momentum-style "Today's focus" input */}
      <form onSubmit={handleFocusSubmit} className="w-full max-w-md mt-3">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => {
            if (draft.trim() !== (focusText || '').trim()) {
              onSaveFocus?.(draft.trim());
            }
          }}
          placeholder="What is your main focus for today?"
          aria-label="Today's main focus"
          className="w-full text-center text-[17px] sm:text-[19px] font-medium bg-transparent border-0 border-b pb-2 outline-none transition-colors"
          style={{
            color: overWallpaper ? '#ffffff' : 'var(--text)',
            borderColor: overWallpaper ? 'rgba(255,255,255,0.45)' : 'var(--separator)',
            textShadow: overWallpaper ? '0 1px 10px rgba(0,0,0,0.35)' : 'none',
          }}
        />
      </form>
    </div>
  );
}

export default GreetingClock;
