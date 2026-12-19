import { Link } from 'react-router-dom';
import { Flame, Lock } from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { TelegramEmoji } from '../components/ui/TelegramEmoji';

/**
 * Optional read-only public showcase (/mystudy/public).
 * Strictly OFF by default. Never exposes private notes, doubts, reminders, or personal data.
 */
export function PublicShowcasePage() {
  const { state, stats } = useMyStudy();
  const cfg = state?.publicShowcase;

  if (!cfg?.enabled) {
    return (
      <div className="max-w-lg mx-auto py-12">
        <Card className="p-10 text-center space-y-4">
          <div className="ms-squircle w-14 h-14 mx-auto" style={{ background: 'var(--fill)', color: 'var(--text-secondary)' }}>
            <Lock size={24} />
          </div>
          <h1 className="text-[24px] font-bold">Public Showcase is Off</h1>
          <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
            This read-only profile is disabled by default. Enable it in Settings and choose which fields to display.
          </p>
          <Link to="/mystudy/settings">
            <Button variant="secondary" size="sm">Open Settings</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-[36px] font-bold tracking-tight ms-hero-gradient">
          {cfg.displayName || 'Study Showcase'}
        </h1>
        <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
          Read-only public progress snapshot · Private notes are never shared
        </p>
      </div>

      {cfg.showStreak && stats && (
        <Card className="p-6 flex items-center justify-center gap-4">
          <Flame size={28} style={{ color: 'var(--orange)' }} />
          <div>
            <p className="text-[28px] font-bold ms-tabular leading-none">{stats.currentStreak} Days</p>
            <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>Current Study Streak</p>
          </div>
        </Card>
      )}

      {cfg.showCourses && (
        <Card className="p-6 space-y-3">
          <h2 className="text-[18px] font-semibold">Courses</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {state.courses.map((c) => {
              const ct = state.topics.filter((t) => t.courseId === c.id);
              const done = ct.filter((t) => t.status === 'done').length;
              return (
                <div key={c.id} className="p-3.5 rounded-[14px]" style={{ background: 'var(--fill)' }}>
                  <p className="font-medium text-[14px] flex items-center gap-2">
                    <TelegramEmoji char={c.emoji} size={18} label={c.title} />
                    <span>{c.title}</span>
                  </p>
                  <p className="text-[12px] ms-tabular" style={{ color: 'var(--text-secondary)' }}>
                    {done}/{ct.length} lessons completed
                  </p>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {cfg.showBadges && stats?.badges && (
        <Card className="p-6 space-y-3">
          <h2 className="text-[18px] font-semibold">Unlocked Badges</h2>
          <div className="flex flex-wrap gap-2">
            {stats.badges.filter((b) => b.unlocked).map((b) => (
              <span
                key={b.id}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-medium"
                style={{ background: 'var(--fill)' }}
              >
                <TelegramEmoji char={b.emoji} size={18} animated label={b.title} />
                <span>{b.title}</span>
              </span>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

export default PublicShowcasePage;
