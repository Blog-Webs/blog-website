import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { formatShortDate } from '../data/dateUtils';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Sheet from '../components/ui/Sheet';
import { useToast } from '../components/ui/Toast';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarPage() {
  const { state, stats, addReminder, logStudySession } = useMyStudy();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const initialDay = searchParams.get('day');
  const [viewDate, setViewDate] = useState(() => {
    if (initialDay) {
      const [y, m] = initialDay.split('-').map(Number);
      return new Date(y, m - 1, 1);
    }
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [selectedDay, setSelectedDay] = useState(initialDay || null);
  const [newRemTitle, setNewRemTitle] = useState('');
  const [newRemTime, setNewRemTime] = useState('19:00');
  const [logMinutes, setLogMinutes] = useState('30');

  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(viewDate),
    [viewDate]
  );

  const cells = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const list = [];
    for (let i = 0; i < firstDay; i++) list.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      list.push({ day: d, key });
    }
    return list;
  }, [viewDate]);

  if (!state || !stats) return null;

  const dayMinutes = selectedDay ? stats.minutesByDay[selectedDay] || 0 : 0;
  const dayReminders = selectedDay
    ? state.reminders.filter((r) => r.date === selectedDay)
    : [];
  const dayDeadlines = selectedDay
    ? state.topics.filter((t) => t.dueDate === selectedDay)
    : [];

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!selectedDay || !newRemTitle.trim()) return;
    addReminder({
      title: newRemTitle,
      date: selectedDay,
      time: newRemTime,
      repeat: 'none',
    });
    setNewRemTitle('');
    showToast({ type: 'success', message: 'Study event scheduled!' });
  };

  const handleQuickLog = () => {
    const mins = Number(logMinutes);
    if (!selectedDay || !Number.isFinite(mins) || mins <= 0) return;
    logStudySession({ minutes: mins, date: selectedDay, kind: 'manual' });
    showToast({ type: 'success', message: `Logged ${mins} min on ${formatShortDate(selectedDay)}` });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight">Calendar</h1>
          <p className="text-[15px] mt-1" style={{ color: 'var(--text-secondary)' }}>
            Tap any day to inspect study minutes, deadlines, and schedule sessions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            aria-label="Previous month"
            onClick={() =>
              setViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
            }
          >
            <ChevronLeft size={16} />
          </Button>
          <span className="text-[15px] font-semibold min-w-[140px] text-center">
            {monthLabel}
          </span>
          <Button
            variant="secondary"
            size="sm"
            aria-label="Next month"
            onClick={() =>
              setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
            }
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>

      <Card className="p-4 sm:p-6">
        {/* Weekday header */}
        <div className="grid grid-cols-7 gap-2 mb-3">
          {WEEKDAYS.map((w) => (
            <div
              key={w}
              className="text-center text-[12px] font-semibold uppercase tracking-wider py-1"
              style={{ color: 'var(--text-tertiary)' }}
            >
              {w}
            </div>
          ))}
        </div>

        {/* Month grid */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {cells.map((cell, idx) => {
            if (!cell) return <div key={`blank-${idx}`} className="h-16 sm:h-20" />;

            const isToday = cell.key === stats.todayKey;
            const mins = stats.minutesByDay[cell.key] || 0;
            const hasReminder = state.reminders.some((r) => r.date === cell.key && !r.done);
            const hasDeadline = state.topics.some((t) => t.dueDate === cell.key);

            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => setSelectedDay(cell.key)}
                className="h-16 sm:h-20 rounded-[14px] p-2 flex flex-col items-center justify-between cursor-pointer transition-colors hover:bg-[var(--fill)]"
                style={{
                  background:
                    mins > 0
                      ? `color-mix(in srgb, var(--green) ${Math.min(35, 10 + Math.round(mins / 3))}%, transparent)`
                      : 'transparent',
                }}
              >
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-semibold ms-tabular"
                  style={{
                    background: isToday ? 'var(--blue)' : 'transparent',
                    color: isToday ? '#ffffff' : 'var(--text)',
                  }}
                >
                  {cell.day}
                </span>

                <div className="flex flex-col items-center gap-0.5">
                  {mins > 0 && (
                    <span className="text-[10px] font-semibold ms-tabular" style={{ color: 'var(--green)' }}>
                      {mins}m
                    </span>
                  )}
                  <div className="flex items-center gap-1">
                    {hasReminder && (
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--orange)' }} />
                    )}
                    {hasDeadline && (
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--blue)' }} />
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Day Detail Bottom Sheet */}
      <Sheet
        isOpen={Boolean(selectedDay)}
        onClose={() => setSelectedDay(null)}
        title={selectedDay ? formatShortDate(selectedDay) : ''}
        subtitle={`${dayMinutes} study minutes logged`}
      >
        <div className="space-y-5">
          {/* Quick log study time */}
          <div className="p-4 rounded-[16px] space-y-3" style={{ background: 'var(--fill)' }}>
            <p className="text-[13px] font-semibold">Log Study Time</p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                value={logMinutes}
                onChange={(e) => setLogMinutes(e.target.value)}
                className="ms-input max-w-[120px]"
              />
              <Button size="sm" onClick={handleQuickLog}>
                <Plus size={14} /> Add Minutes
              </Button>
            </div>
          </div>

          {/* Deadlines */}
          {dayDeadlines.length > 0 && (
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-secondary)' }}>
                Lesson Deadlines
              </p>
              <ul className="space-y-2">
                {dayDeadlines.map((t) => (
                  <li key={t.id} className="p-3 rounded-[14px] text-[14px] font-medium" style={{ background: 'var(--fill)' }}>
                    {t.name}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Scheduled Reminders */}
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-secondary)' }}>
              Scheduled Reminders
            </p>
            {dayReminders.length === 0 ? (
              <p className="text-[13px]" style={{ color: 'var(--text-tertiary)' }}>
                No reminders for this day yet.
              </p>
            ) : (
              <ul className="space-y-2">
                {dayReminders.map((r) => (
                  <li key={r.id} className="p-3 rounded-[14px] flex justify-between text-[14px]" style={{ background: 'var(--fill)' }}>
                    <span className={r.done ? 'line-through opacity-60' : ''}>{r.title}</span>
                    <span className="ms-tabular text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                      {r.time}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Inline Add Reminder */}
          <form onSubmit={handleAddEvent} className="space-y-3 pt-2" style={{ borderTop: '1px solid var(--separator)' }}>
            <p className="text-[13px] font-semibold">Schedule Study Session</p>
            <input
              value={newRemTitle}
              onChange={(e) => setNewRemTitle(e.target.value)}
              placeholder="e.g. Revise Consistent Hashing"
              className="ms-input"
            />
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={newRemTime}
                onChange={(e) => setNewRemTime(e.target.value)}
                className="ms-input max-w-[150px]"
              />
              <Button type="submit" size="sm">
                Add to Day
              </Button>
            </div>
          </form>
        </div>
      </Sheet>
    </div>
  );
}

export default CalendarPage;
