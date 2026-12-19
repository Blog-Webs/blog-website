import { useEffect, useRef, useState } from 'react';
import { Clock, Maximize2, Minimize2, Play } from 'lucide-react';
import { loadYouTubeIframeAPI, getYouTubeThumbnail } from '../../data/youtube';
import { formatDuration } from '../../data/dateUtils';
import Button from '../ui/Button';

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

export function YouTubePlayer({
  videoId,
  startSeconds = 0,
  autoMarkDone = true,
  theatreMode = false,
  onToggleTheatre,
  onProgress,
  onAddTimestampNote,
  onEnded,
}) {
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const tickRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [currentTime, setCurrentTime] = useState(startSeconds || 0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!videoId) return;
    let mounted = true;
    setReady(false);
    setError('');

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (!mounted || !containerRef.current) return;
        if (playerRef.current?.destroy) {
          playerRef.current.destroy();
        }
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
            start: Math.max(0, Math.floor(startSeconds || 0)),
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              if (!mounted) return;
              setReady(true);
            },
            onStateChange: (event) => {
              if (!mounted) return;
              // 1 = PLAYING, 0 = ENDED
              if (event.data === 1) {
                if (tickRef.current) clearInterval(tickRef.current);
                tickRef.current = setInterval(() => {
                  const t = playerRef.current?.getCurrentTime?.();
                  if (typeof t === 'number' && Number.isFinite(t)) {
                    setCurrentTime(t);
                    onProgress?.(t, 5);
                  }
                }, 5000);
              } else {
                if (tickRef.current) {
                  clearInterval(tickRef.current);
                  tickRef.current = null;
                }
                const t = playerRef.current?.getCurrentTime?.();
                if (typeof t === 'number' && Number.isFinite(t)) {
                  setCurrentTime(t);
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
    try {
      playerRef.current?.setPlaybackRate?.(rate);
    } catch {
      // ignore
    }
  };

  const handleTimestamp = () => {
    const t = playerRef.current?.getCurrentTime?.() ?? currentTime;
    onAddTimestampNote?.(Math.floor(t));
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
          Paste a YouTube watch, youtu.be, shorts, or embed URL to watch right here without leaving MyStudy.
        </p>
      </div>
    );
  }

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

      {/* Floating Glass Control Bar outside the iframe */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleTimestamp}>
            <Clock size={14} />
            <span>Add timestamp note ({formatDuration(currentTime)})</span>
          </Button>

          <div
            className="inline-flex items-center p-1 rounded-full ms-glass"
            aria-label="Playback speed"
          >
            {SPEEDS.map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => changeSpeed(rate)}
                className="px-2.5 py-1 rounded-full text-[12px] font-semibold ms-tabular cursor-pointer transition-colors"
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
        </div>

        {onToggleTheatre && (
          <Button variant="ghost" size="sm" onClick={onToggleTheatre} aria-label="Toggle theatre mode">
            {theatreMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            <span>{theatreMode ? 'Exit Theatre' : 'Theatre'}</span>
          </Button>
        )}
      </div>
    </div>
  );
}

export default YouTubePlayer;
