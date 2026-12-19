import React, { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { getGreeting } from '../../data/dateUtils';
import PandaMascot from './PandaMascot';

/**
 * Momentum-style live clock + greeting hero with optional clean-view toggle
 * and the animated panda mascot peeking above the user's name.
 */
export function GreetingClock({
  firstName = 'Scholar',
  timeZone = 'Asia/Kolkata',
  focusText = '',
  onSaveFocus,
  cleanView = false,
  onToggleCleanView,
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
    <div
      className={`relative text-center flex flex-col items-center gap-3 ${
        cleanView ? 'py-16 sm:py-24' : 'pt-6 sm:pt-10 pb-2'
      }`}
    >
      {/* Clean View Toggle Button */}
      {onToggleCleanView && (
        <button
          type="button"
          onClick={onToggleCleanView}
          aria-label={cleanView ? 'Exit clean view (Shift+F)' : 'Enter clean view (Shift+F)'}
          title={cleanView ? 'Exit clean view (Shift+F)' : 'Clean view (Shift+F)'}
          className="ms-glass inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium cursor-pointer transition-transform hover:scale-105 mb-2"
          style={{
            color: overWallpaper ? 'rgba(255,255,255,0.9)' : 'var(--text-secondary)',
          }}
        >
          {cleanView ? <Eye size={13} /> : <EyeOff size={13} />}
          <span>{cleanView ? 'Show dashboard' : 'Clean view'}</span>
        </button>
      )}

      {/* Big Centred Clock */}
      <div
        className="font-bold tracking-tight leading-none ms-tabular select-none"
        style={{
          fontSize: cleanView ? 'clamp(64px, 12vw, 132px)' : 'clamp(52px, 9vw, 96px)',
          color: overWallpaper ? '#ffffff' : 'var(--text)',
          textShadow: overWallpaper ? '0 6px 28px rgba(0,0,0,0.38)' : 'none',
        }}
      >
        {timeString}
      </div>

      {/* Greeting + Name (no rounded pill) + Small Animated Panda popping from name */}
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
