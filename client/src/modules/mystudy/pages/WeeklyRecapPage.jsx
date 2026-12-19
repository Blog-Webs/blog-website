import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Printer, Snowflake } from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { computeWeeklyGoalProgress } from '../data/goals';
import { formatShortDate } from '../data/dateUtils';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { ActivityRings } from '../components/ui/ProgressRing';

export function WeeklyRecapPage() {
  const { state, stats } = useMyStudy();
  const [weekOffset, setWeekOffset] = useState(0);

  if (!state || !stats) return null;

  const current = computeWeeklyGoalProgress({
    sessions: state.studySessions,
    topics: state.topics,
    reviews: state.reviews || [],
    goals: state.weeklyGoals,
    weekOffset,
    timeZone: state.settings.timezone,
  });

  const previous = computeWeeklyGoalProgress({
    sessions: state.studySessions,
    topics: state.topics,
    reviews: state.reviews || [],
    goals: state.weeklyGoals,
    weekOffset: weekOffset - 1,
    timeZone: state.settings.timezone,
  });

  const deltaMins = current.minutes - previous.minutes;
  const maxMin = Math.max(...Object.values(current.dailyMinutes), 30);
  const days = Object.entries(current.dailyMinutes);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight">Weekly Recap</h1>
          <p className="text-[15px] mt-1 ms-tabular" style={{ color: 'var(--text-secondary)' }}>
            {formatShortDate(current.startKey)} – {formatShortDate(current.endKey)}
          </p>
        </div>

        <div className="flex items-center gap-2 print:hidden">
          <Button variant="secondary" size="sm" onClick={() => setWeekOffset((w) => w - 1)}>
            <ChevronLeft size={16} />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={weekOffset === 0}
            onClick={() => setWeekOffset((w) => Math.min(0, w + 1))}
          >
            <ChevronRight size={16} />
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <Printer size={14} /> Print / Share
          </Button>
        </div>
      </div>

      {/* Freeze indicator */}
      {stats.freezeAppliedRecently && (
        <div
          className="rounded-[18px] p-4 flex items-center gap-3 text-[14px]"
          style={{ background: 'rgba(48, 176, 199, 0.14)', color: 'var(--teal)' }}
        >
          <Snowflake size={18} />
          <span>
            <strong>Freeze used</strong> — your weekly free streak freeze kept your streak alive on a missed day.
          </span>
        </div>
      )}

      {/* Summary Rings + Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <Card className="md:col-span-5 p-6 flex flex-col items-center justify-center gap-4">
          <ActivityRings
            size={152}
            strokeWidth={12}
            rings={[
              { value: current.minutesPct, color: 'var(--blue)' },
              { value: current.topicsPct, color: 'var(--green)' },
              { value: current.cardsPct, color: 'var(--orange)' },
            ]}
          />
          <p className="text-[13px] text-center" style={{ color: 'var(--text-secondary)' }}>
            Weekly Targets: {current.targets.minutes}m · {current.targets.topics} topics · {current.targets.cards} cards
          </p>
        </Card>

        <div className="md:col-span-7 grid grid-cols-2 gap-4">
          <Card className="p-5">
            <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
              Total Time
            </p>
            <p className="text-[30px] font-bold ms-tabular mt-1">
              {(current.minutes / 60).toFixed(1)}h
            </p>
            <p className="text-[12px] mt-1" style={{ color: deltaMins >= 0 ? 'var(--green)' : 'var(--orange)' }}>
              {deltaMins >= 0 ? `+${deltaMins}` : deltaMins} min vs last week
            </p>
          </Card>

          <Card className="p-5">
            <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
              Topics Done
            </p>
            <p className="text-[30px] font-bold ms-tabular mt-1">
              {current.topicsDone}
            </p>
            <p className="text-[12px] mt-1" style={{ color: 'var(--text-secondary)' }}>
              Goal: {current.targets.topics}
            </p>
          </Card>

          <Card className="p-5">
            <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
              Best Day
            </p>
            <p className="text-[22px] font-bold ms-tabular mt-1">
              {current.bestDay ? formatShortDate(current.bestDay) : '—'}
            </p>
            <p className="text-[12px] mt-1" style={{ color: 'var(--text-secondary)' }}>
              {current.bestDayMinutes} minutes
            </p>
          </Card>

          <Card className="p-5">
            <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
              Cards Reviewed
            </p>
            <p className="text-[30px] font-bold ms-tabular mt-1">
              {current.cardsReviewed}
            </p>
            <p className="text-[12px] mt-1" style={{ color: 'var(--text-secondary)' }}>
              Current streak: {stats.currentStreak}d
            </p>
          </Card>
        </div>
      </div>

      {/* Animated Daily Bar Chart */}
      <Card className="p-6">
        <h2 className="text-[18px] font-semibold mb-5">Daily Breakdown</h2>
        <div className="grid grid-cols-7 gap-3 items-end h-[170px]">
          {days.map(([dateKey, mins], idx) => {
            const pct = Math.max(5, Math.round((mins / maxMin) * 100));
            return (
              <div key={dateKey} className="flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] ms-tabular" style={{ color: 'var(--text-tertiary)' }}>
                  {mins > 0 ? `${mins}m` : ''}
                </span>
                <div className="w-full flex-1 flex items-end justify-center">
                  <motion.div
                    key={`${weekOffset}-${dateKey}`}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.5, delay: idx * 0.04 }}
                    style={{
                      height: `${pct}%`,
                      transformOrigin: 'bottom',
                      background: 'linear-gradient(180deg, var(--blue), var(--indigo))',
                    }}
                    className="w-full max-w-[38px] rounded-full"
                  />
                </div>
                <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  {formatShortDate(dateKey).split(' ')[1]}
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

export default WeeklyRecapPage;
