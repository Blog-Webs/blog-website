import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Download } from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { addDays } from '../data/dateUtils';
import { exportSessionsToCsv } from '../data/exports';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import SegmentedControl from '../components/ui/SegmentedControl';
import { useToast } from '../components/ui/Toast';

const RANGES = [
  { value: '7', label: '7d' },
  { value: '30', label: '30d' },
  { value: '90', label: '90d' },
  { value: '365', label: 'Year' },
];

export function AnalyticsPage() {
  const { state, stats } = useMyStudy();
  const { showToast } = useToast();
  const [rangeDays, setRangeDays] = useState('30');

  const data = useMemo(() => {
    if (!state || !stats) return null;
    const days = Number(rangeDays);
    const cutoff = addDays(stats.todayKey, -days + 1);
    const filtered = state.studySessions.filter((s) => (s.date || '') >= cutoff);

    // By course
    const byCourse = {};
    for (const c of state.courses) byCourse[c.id] = { title: c.title, emoji: c.emoji, color: c.color, minutes: 0 };
    const topicMap = new Map(state.topics.map((t) => [t.id, t]));
    for (const s of filtered) {
      const t = s.topicId ? topicMap.get(s.topicId) : null;
      if (t && byCourse[t.courseId]) {
        byCourse[t.courseId].minutes += Number(s.minutes) || 0;
      }
    }

    // By weekday
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((label) => ({ label, minutes: 0 }));
    // By time of day
    const tod = [
      { label: 'Morning', minutes: 0 },
      { label: 'Afternoon', minutes: 0 },
      { label: 'Evening', minutes: 0 },
      { label: 'Night', minutes: 0 },
    ];

    let timedCount = 0;
    let totalMins = 0;
    for (const s of filtered) {
      const mins = Number(s.minutes) || 0;
      if (mins > 0) {
        timedCount++;
        totalMins += mins;
      }
      if (s.date) {
        const [y, m, d] = s.date.split('-').map(Number);
        const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
        weekdays[dow].minutes += mins;
      }
      if (s.createdAt) {
        const h = new Date(s.createdAt).getHours();
        if (h < 12) tod[0].minutes += mins;
        else if (h < 17) tod[1].minutes += mins;
        else if (h < 21) tod[2].minutes += mins;
        else tod[3].minutes += mins;
      }
    }

    const avgSession = timedCount ? Math.round(totalMins / timedCount) : 0;
    const filteredReviews = (state.reviews || []).filter((r) => (r.date || '') >= cutoff);
    const retained = filteredReviews.filter((r) => r.rating >= 3).length;
    const retentionRate = filteredReviews.length
      ? Math.round((retained / filteredReviews.length) * 100)
      : 0;

    return {
      totalMins,
      avgSession,
      retentionRate,
      reviewCount: filteredReviews.length,
      byCourse: Object.values(byCourse).sort((a, b) => b.minutes - a.minutes),
      weekdays,
      tod,
    };
  }, [state, stats, rangeDays]);

  if (!state || !stats || !data) return null;

  const maxCourse = Math.max(1, ...data.byCourse.map((c) => c.minutes));
  const maxWeekday = Math.max(1, ...data.weekdays.map((w) => w.minutes));
  const maxTod = Math.max(1, ...data.tod.map((t) => t.minutes));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight">Analytics</h1>
          <p className="text-[15px] mt-1" style={{ color: 'var(--text-secondary)' }}>
            Insights across courses, study habits, and retention.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            layoutId="ms-analytics-range"
            size="sm"
            value={rangeDays}
            onChange={setRangeDays}
            options={RANGES}
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              exportSessionsToCsv(state.studySessions, state.topics, state.courses);
              showToast({ type: 'success', message: 'Exported study sessions CSV!' });
            }}
          >
            <Download size={14} /> Export CSV
          </Button>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
            Study Time
          </p>
          <p className="text-[28px] font-bold ms-tabular mt-1">{(data.totalMins / 60).toFixed(1)}h</p>
        </Card>
        <Card className="p-5">
          <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
            Avg Session
          </p>
          <p className="text-[28px] font-bold ms-tabular mt-1">{data.avgSession}m</p>
        </Card>
        <Card className="p-5">
          <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
            Card Retention
          </p>
          <p className="text-[28px] font-bold ms-tabular mt-1">
            {data.reviewCount ? `${data.retentionRate}%` : '—'}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
            Topics Done
          </p>
          <p className="text-[28px] font-bold ms-tabular mt-1">{stats.topicsCompleted}</p>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-6 space-y-4">
          <h2 className="text-[18px] font-semibold">Study Time by Course</h2>
          <div className="space-y-3">
            {data.byCourse.map((c) => (
              <div key={c.title} className="space-y-1.5">
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium">{c.emoji} {c.title}</span>
                  <span className="ms-tabular" style={{ color: 'var(--text-secondary)' }}>{c.minutes} min</span>
                </div>
                <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--fill)' }}>
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: c.minutes / maxCourse }}
                    transition={{ duration: 0.6 }}
                    style={{ transformOrigin: 'left', background: c.color }}
                    className="h-full w-full rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-[18px] font-semibold mb-4">By Weekday</h2>
          <div className="grid grid-cols-7 gap-2 items-end h-[170px]">
            {data.weekdays.map((w, idx) => (
              <div key={w.label} className="flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[10px] ms-tabular" style={{ color: 'var(--text-tertiary)' }}>
                  {w.minutes > 0 ? `${w.minutes}m` : ''}
                </span>
                <div className="w-full flex-1 flex items-end justify-center">
                  <motion.div
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: Math.max(0.04, w.minutes / maxWeekday) }}
                    transition={{ duration: 0.5, delay: idx * 0.04 }}
                    style={{
                      transformOrigin: 'bottom',
                      background: 'linear-gradient(180deg, var(--green), var(--teal))',
                    }}
                    className="w-full max-w-[30px] h-full rounded-full"
                  />
                </div>
                <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{w.label}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 lg:col-span-2">
          <h2 className="text-[18px] font-semibold mb-4">Study Time by Time of Day</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {data.tod.map((slot) => (
              <div key={slot.label} className="p-4 rounded-[18px]" style={{ background: 'var(--fill)' }}>
                <p className="text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>{slot.label}</p>
                <p className="text-[22px] font-bold ms-tabular mt-1">{slot.minutes}m</p>
                <div className="h-1.5 rounded-full overflow-hidden mt-3" style={{ background: 'var(--bg-elevated)' }}>
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: slot.minutes / maxTod }}
                    transition={{ duration: 0.6 }}
                    style={{ transformOrigin: 'left', background: 'var(--blue)' }}
                    className="h-full w-full rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default AnalyticsPage;
