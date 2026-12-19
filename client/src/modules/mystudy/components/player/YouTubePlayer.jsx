import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Clock, Flag, Maximize2, Minimize2, Play, Repeat, Volume2 } from 'lucide-react';
import { loadYouTubeIframeAPI, getYouTubeThumbnail } from '../../data/youtube';
import { formatDuration } from '../../data/dateUtils';
import Button from '../ui/Button';

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

function getPrefsKey(videoId) {
  return `mystudy_vprefs_${videoId}`;
}

function loadVideoPrefs(videoId) {
  if (!videoId || typeof window === 'undefined') return {};
  try {
    return JSON.parse(window.localStorage.getItem(getPrefsKey(videoId)) || '{}');
  } catch {
    return {};
  }
}

function saveVideoPrefs(videoId, patch) {
  if (!videoId || typeof window === 'undefined') return;
  try {
    const prev = loadVideoPrefs(videoId);
    window.localStorage.setItem(getPrefsKey(videoId), JSON.stringify({ ...prev, ...patch }));
  } catch {
    // ignore storage quota errors
  }
}

export const YouTubePlayer = forwardRef(function YouTubePlayer(
  {
    videoId,
    startSeconds = 0,
    autoMarkDone = true,
    theatreMode = false,
    onToggleTheatre,
    onProgress,
    onAddTimestampNote,
    onFlagDoubt,
    onEnded,
  },
  ref
) {
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const tickRef = useRef(null);
  const loopRef = useRef({ a: null, b: null, active: false });

  const initialPrefs = loadVideoPrefs(videoId);
  const [ready, setReady] = useState(false);
  const [speed, setSpeed] = useState(initialPrefs.speed || 1);
  const [volume, setVolume] = useState(typeof initialPrefs.volume === 'number' ? initialPrefs.volume : 100);
  const [currentTime, setCurrentTime] = useState(startSeconds || initialPrefs.position || 0);
  const [duration, setDuration] = useState(0);
  const [loopA, setLoopA] = useState(null);
  const [loopB, setLoopB] = useState(null);
  const [loopActive, setLoopActive] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loopRef.current = { a: loopA, b: loopB, active: loopActive };
  }, [loopA, loopB, loopActive]);

  // Expose seekTo & getCurrentTime to parent (for clicking timestamp notes/doubts)
  useImperativeHandle(ref, () => ({
    seekTo(sec) {
      const target = Math.max(0, Number(sec) || 0);
      setCurrentTime(target);
      try {
        playerRef.current?.seekTo?.(target, true);
      } catch {
        // ignore
      }
    },
    getCurrentTime() {
      try {
        return playerRef.current?.getCurrentTime?.() ?? currentTime;
      } catch {
        return currentTime;
      }
    },
  }));

  // Keyboard shortcuts: N = add note at current time, D = flag doubt
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        const t = playerRef.current?.getCurrentTime?.() ?? currentTime;
        onAddTimestampNote?.(Math.floor(t));
      } else if (e.key.toLowerCase() === 'd') {
        e.preventDefault();
        const t = playerRef.current?.getCurrentTime?.() ?? currentTime;
        onFlagDoubt?.(Math.floor(t));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentTime, onAddTimestampNote, onFlagDoubt]);

  useEffect(() => {
    if (!videoId) return;
    let mounted = true;
    const saved = loadVideoPrefs(videoId);
    setReady(false);
    setError('');
    setLoopA(null);
    setLoopB(null);
    setLoopActive(false);

    const startAt = Math.max(0, Math.floor(startSeconds || saved.position || 0));

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (!mounted || !containerRef.current) return;
        if (playerRef.current?.destroy) playerRef.current.destroy();
        const hostEl = document.createElement('div');
        containerRef.current.innerHTML = '';
        containerRef.current.appendChild(hostEl);

        playerRef.current = new YT.Player(hostEl, {
          host: 'https://www.youtube-nocookie.com',
          videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            rel: 0,
            modestbranding: 1,
            start: startAt,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (!mounted) return;
              setReady(true);
              const dur = event.target?.getDuration?.() || 0;
              setDuration(dur);
              if (saved.speed) {
                setSpeed(saved.speed);
                event.target?.setPlaybackRate?.(saved.speed);
              }
              if (typeof saved.volume === 'number') {
                setVolume(saved.volume);
                event.target?.setVolume?.(saved.volume);
              }
            },
            onStateChange: (event) => {
              if (!mounted) return;
              if (event.data === 1) {
                if (tickRef.current) clearInterval(tickRef.current);
                tickRef.current = setInterval(() => {
                  const t = playerRef.current?.getCurrentTime?.();
                  if (typeof t !== 'number' || !Number.isFinite(t)) return;
                  setCurrentTime(t);
                  saveVideoPrefs(videoId, { position: Math.floor(t) });
                  const lp = loopRef.current;
                  if (lp.active && lp.a !== null && lp.b !== null && lp.b > lp.a && t >= lp.b) {
                    playerRef.current?.seekTo?.(lp.a, true);
                  }
                  onProgress?.(t, 1);
                }, 1000);
              } else {
                if (tickRef.current) {
                  clearInterval(tickRef.current);
                  tickRef.current = null;
                }
                const t = playerRef.current?.getCurrentTime?.();
                if (typeof t === 'number' && Number.isFinite(t)) {
                  setCurrentTime(t);
                  saveVideoPrefs(videoId, { position: Math.floor(t) });
                  onProgress?.(t, 0);
                }
              }
              if (event.data === 0 && autoMarkDone) {
                onEnded?.();
              }
            },
            onError: () => {
              if (mounted) setError('Could not load this YouTube video. Verify embedding is allowed.');
            },
          },
        });
      })
      .catch(() => {
        if (mounted) setError('YouTube IFrame API failed to load. Check your connection.');
      });

    return () => {
      mounted = false;
      if (tickRef.current) clearInterval(tickRef.current);
      if (playerRef.current?.destroy) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId]);

  const changeSpeed = (rate) => {
    setSpeed(rate);
    saveVideoPrefs(videoId, { speed: rate });
    try {
      playerRef.current?.setPlaybackRate?.(rate);
    } catch {
      // ignore
    }
  };

  const changeVolume = (val) => {
    const v = Number(val);
    setVolume(v);
    saveVideoPrefs(videoId, { volume: v });
    try {
      playerRef.current?.setVolume?.(v);
    } catch {
      // ignore
    }
  };

  const setPointA = () => {
    const t = Math.floor(playerRef.current?.getCurrentTime?.() ?? currentTime);
    setLoopA(t);
    if (loopB !== null && t >= loopB) setLoopB(null);
  };

  const setPointB = () => {
    const t = Math.floor(playerRef.current?.getCurrentTime?.() ?? currentTime);
    if (loopA !== null && t > loopA) {
      setLoopB(t);
      setLoopActive(true);
    }
  };

  const clearLoop = () => {
    setLoopA(null);
    setLoopB(null);
    setLoopActive(false);
  };

  if (!videoId) {
    return (
      <div
        className="rounded-[28px] aspect-video flex flex-col items-center justify-center p-8 text-center"
        style={{ background: 'var(--bg-elevated)', boxShadow: 'var(--shadow-md)' }}
      >
        <div
          className="ms-squircle w-14 h-14 mb-4"
          style={{ background: 'var(--fill)', color: 'var(--blue)' }}
        >
          <Play size={24} />
        </div>
        <h3 className="text-[18px] font-semibold mb-1" style={{ color: 'var(--text)' }}>
          No video attached yet
        </h3>
        <p className="text-[14px] max-w-sm" style={{ color: 'var(--text-secondary)' }}>
          Paste a YouTube watch, youtu.be, shorts, or embed URL above to watch right here without leaving MyStudy.
        </p>
      </div>
    );
  }

  const loopStartPct = duration > 0 && loopA !== null ? Math.min(100, (loopA / duration) * 100) : 0;
  const loopWidthPct =
    duration > 0 && loopA !== null && loopB !== null
      ? Math.max(0, Math.min(100 - loopStartPct, ((loopB - loopA) / duration) * 100))
      : 0;

  return (
    <div className="space-y-3">
      {/* Player Shell */}
      <div
        className="relative w-full aspect-video rounded-[28px] overflow-hidden bg-black"
        style={{ boxShadow: 'var(--shadow-lg)' }}
      >
        {!ready && !error && (
          <img
            src={getYouTubeThumbnail(videoId)}
            alt="Video thumbnail"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
        )}
        <div ref={containerRef} className="w-full h-full" />
        {error && (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center bg-black/80 text-white text-[14px]">
            {error}
          </div>
        )}
      </div>

      {/* A/B Loop timeline range bar */}
      {(loopA !== null || loopB !== null) && (
        <div className="px-3 py-2 rounded-[14px] ms-glass flex items-center gap-3 text-[12px]">
          <Repeat size={13} style={{ color: loopActive ? 'var(--green)' : 'var(--text-secondary)' }} />
          <div className="flex-1 h-2 rounded-full relative overflow-hidden" style={{ background: 'var(--fill)' }}>
            <div
              className="absolute top-0 bottom-0 rounded-full"
              style={{
                left: `${loopStartPct}%`,
                width: `${loopWidthPct || 2}%`,
                background: 'var(--green)',
              }}
            />
          </div>
          <span className="ms-tabular font-medium" style={{ color: 'var(--text-secondary)' }}>
            A: {loopA !== null ? formatDuration(loopA) : '--'} · B: {loopB !== null ? formatDuration(loopB) : '--'}
          </span>
          <button
            type="button"
            onClick={clearLoop}
            className="text-[11px] font-semibold cursor-pointer"
            style={{ color: 'var(--red)' }}
          >
            Clear
          </button>
        </div>
      )}

      {/* Floating Glass Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onAddTimestampNote?.(Math.floor(playerRef.current?.getCurrentTime?.() ?? currentTime))}
            title="Shortcut: N"
          >
            <Clock size={14} />
            <span>Note ({formatDuration(currentTime)})</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => onFlagDoubt?.(Math.floor(playerRef.current?.getCurrentTime?.() ?? currentTime))}
            title="Shortcut: D"
            style={{ color: 'var(--orange)' }}
          >
            <Flag size={14} />
            <span>Doubt</span>
          </Button>

          <div className="inline-flex items-center p-1 rounded-full ms-glass" aria-label="Loop section controls">
            <button
              type="button"
              onClick={setPointA}
              className="px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer hover:bg-[var(--fill)]"
              style={{ color: loopA !== null ? 'var(--green)' : 'var(--text-secondary)' }}
            >
              Set A
            </button>
            <button
              type="button"
              onClick={setPointB}
              disabled={loopA === null}
              className="px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer hover:bg-[var(--fill)] disabled:opacity-40"
              style={{ color: loopB !== null ? 'var(--green)' : 'var(--text-secondary)' }}
            >
              Set B
            </button>
            {loopA !== null && loopB !== null && (
              <button
                type="button"
                onClick={() => setLoopActive((v) => !v)}
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer"
                style={{
                  background: loopActive ? 'var(--green)' : 'transparent',
                  color: loopActive ? '#fff' : 'var(--text-secondary)',
                }}
              >
                {loopActive ? 'Loop On' : 'Loop Off'}
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Speed selector */}
          <div className="inline-flex items-center p-1 rounded-full ms-glass" aria-label="Playback speed">
            {SPEEDS.map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => changeSpeed(rate)}
                className="px-2 py-1 rounded-full text-[11px] font-semibold ms-tabular cursor-pointer transition-colors"
                style={{
                  background: speed === rate ? 'var(--bg-elevated)' : 'transparent',
                  color: speed === rate ? 'var(--text)' : 'var(--text-secondary)',
                  boxShadow: speed === rate ? 'var(--shadow-sm)' : 'none',
                }}
              >
                {rate}x
              </button>
            ))}
          </div>

          {/* Volume slider */}
          <label className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full ms-glass text-[11px]">
            <Volume2 size={13} style={{ color: 'var(--text-secondary)' }} />
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => changeVolume(e.target.value)}
              aria-label="Volume"
              className="w-16 accent-[#0071e3]"
            />
          </label>

          {onToggleTheatre && (
            <Button variant="ghost" size="sm" onClick={onToggleTheatre} aria-label="Toggle theatre mode">
              {theatreMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
});

export default YouTubePlayer;
