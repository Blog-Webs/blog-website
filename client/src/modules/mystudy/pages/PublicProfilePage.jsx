import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Copy, Flame, Lock } from 'lucide-react';
import api from '../../core/api/client';
import { PRESET_AVATARS } from '../data/profile';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Heatmap from '../components/ui/Heatmap';
import { ProgressRing } from '../components/ui/ProgressRing';
import { TelegramEmoji } from '../components/ui/TelegramEmoji';
import { MemojiAvatar } from '../components/ui/MemojiAvatar';

/**
 * Read-only public profile page (/u/:username).
 * Fetches strictly whitelisted fields from /api/mystudy/public/:username.
 */
export function PublicProfilePage() {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get(`/mystudy/public/${encodeURIComponent(username || '')}`)
      .then(({ data: payload }) => {
        if (!active) return;
        setData(payload);
        // Set noindex unless user opted in to search engines
        let meta = document.querySelector('meta[name="robots"]');
        if (!meta) {
          meta = document.createElement('meta');
          meta.setAttribute('name', 'robots');
          document.head.appendChild(meta);
        }
        meta.setAttribute('content', payload.allowIndexing ? 'index,follow' : 'noindex,nofollow');
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [username]);

  if (error) {
    return (
      <div className="ms-scope min-h-screen flex items-center justify-center p-6">
        <Card className="max-w-md w-full p-10 text-center space-y-4">
          <div className="ms-squircle w-14 h-14 mx-auto" style={{ background: 'var(--fill)', color: 'var(--text-secondary)' }}>
            <Lock size={24} />
          </div>
          <h1 className="text-[22px] font-bold">Profile Not Available</h1>
          <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
            This profile is private or does not exist.
          </p>
          <Link to="/mystudy">
            <Button variant="secondary">Open MyStudy</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="ms-scope min-h-screen p-8 max-w-4xl mx-auto space-y-5">
        <div className="h-32 rounded-[22px] ms-skeleton" />
        <div className="h-48 rounded-[22px] ms-skeleton" />
      </div>
    );
  }

  const preset = PRESET_AVATARS.find((p) => p.id === data.avatarPreset) || PRESET_AVATARS[0];

  return (
    <div className="ms-scope min-h-screen px-4 sm:px-6 py-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card className="p-6 sm:p-8 flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            {data.publicFields?.avatar && (
              data.avatarType === 'upload' && data.avatarDataUrl ? (
                <img
                  src={data.avatarDataUrl}
                  alt={data.displayName || data.username}
                  className="w-20 h-20 rounded-[22px] object-cover"
                />
              ) : preset.kind === 'memoji' ? (
                <MemojiAvatar id={preset.id} size={80} className="rounded-[22px]" />
              ) : (
                <div className="ms-squircle w-20 h-20" style={{ background: preset.bg }}>
                  <TelegramEmoji char={preset.emoji} size={46} animated interactive={false} />
                </div>
              )
            )}
            <div>
              {data.publicFields?.name && (
                <h1 className="text-[28px] font-bold">{data.displayName || data.username}</h1>
              )}
              <p className="text-[14px] font-medium" style={{ color: 'var(--blue)' }}>
                @{data.username}
              </p>
              {data.publicFields?.bio && data.bio && (
                <p className="text-[14px] mt-1 max-w-md" style={{ color: 'var(--text-secondary)' }}>
                  {data.bio}
                </p>
              )}
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigator.clipboard?.writeText(window.location.href)}
          >
            <Copy size={14} /> Share
          </Button>
        </Card>

        {data.publicFields?.heatmap && data.minutesByDay && (
          <Card className="p-6 space-y-3">
            <h2 className="text-[18px] font-semibold flex items-center gap-2">
              <Flame size={18} style={{ color: 'var(--orange)' }} /> Study Activity
            </h2>
            <Heatmap minutesByDay={data.minutesByDay} weeks={30} />
          </Card>
        )}

        {data.publicFields?.courses && data.courses?.length > 0 && (
          <Card className="p-6 space-y-3">
            <h2 className="text-[18px] font-semibold">Courses Progress</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {data.courses.map((c) => {
                const pct = c.totalTopics ? Math.round((c.doneTopics / c.totalTopics) * 100) : 0;
                return (
                  <div
                    key={c.id}
                    className="flex items-center gap-3 p-3.5 rounded-[16px]"
                    style={{ background: 'var(--fill)' }}
                  >
                    <ProgressRing progress={pct} size={44} strokeWidth={4.5} color={c.color}>
                      <span className="text-[10px] font-bold">{pct}%</span>
                    </ProgressRing>
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold truncate">{c.title}</p>
                      <p className="text-[12px] ms-tabular" style={{ color: 'var(--text-secondary)' }}>
                        {c.doneTopics}/{c.totalTopics} lessons
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

export default PublicProfilePage;
