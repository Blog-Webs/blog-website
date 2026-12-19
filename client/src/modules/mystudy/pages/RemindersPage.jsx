import { useState } from 'react';
import { Bell, Check, Info, Plus, Trash2 } from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { formatShortDate } from '../data/dateUtils';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Toggle from '../components/ui/Toggle';
import { useToast } from '../components/ui/Toast';

export function RemindersPage() {
  const { state, stats, addReminder, updateReminder, deleteReminder, updateSettings } =
    useMyStudy();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(stats?.todayKey || '');
  const [time, setTime] = useState('20:00');
  const [repeat, setRepeat] = useState('daily');

  if (!state || !stats) return null;

  const permSupported = typeof window !== 'undefined' && 'Notification' in window;
  const permission = permSupported ? Notification.permission : 'unsupported';

  const handleToggleNotifications = async (enable) => {
    if (!permSupported) {
      showToast({ type: 'error', message: 'Browser notifications are not supported here.' });
      return;
    }
    if (!enable) {
      updateSettings({ notificationsEnabled: false });
      return;
    }
    const result = await Notification.requestPermission();
    if (result === 'granted') {
      updateSettings({ notificationsEnabled: true });
      showToast({ type: 'success', message: 'Browser notifications enabled!' });
      try {
        new Notification('MyStudy Reminders Enabled', {
          body: 'You will receive gentle nudges while MyStudy is active.',
        });
      } catch {
        // ignore if blocked on device
      }
    } else {
      updateSettings({ notificationsEnabled: false });
      showToast({ type: 'info', message: 'Permission not granted. In-app reminders remain active.' });
    }
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addReminder({
      title,
      date: date || stats.todayKey,
      time,
      repeat,
    });
    setTitle('');
    showToast({ type: 'success', message: 'Reminder created' });
  };

  const overdue = state.reminders.filter((r) => !r.done && r.date < stats.todayKey);
  const today = state.reminders.filter((r) => !r.done && r.date === stats.todayKey);
  const scheduled = state.reminders.filter((r) => !r.done && r.date > stats.todayKey);
  const completed = state.reminders.filter((r) => r.done);

  const renderGroup = (label, items, color = 'var(--text-secondary)') =>
    items.length > 0 && (
      <div className="space-y-2">
        <p className="text-[12px] font-semibold uppercase tracking-wider px-2" style={{ color }}>
          {label} ({items.length})
        </p>
        <div
          className="rounded-[22px] overflow-hidden divide-y"
          style={{ background: 'var(--bg-elevated)', boxShadow: 'var(--shadow-sm)', borderColor: 'var(--separator)' }}
        >
          {items.map((rem) => (
            <div
              key={rem.id}
              className="flex items-center gap-3.5 px-4 py-3.5"
              style={{ borderColor: 'var(--separator)' }}
            >
              <button
                type="button"
                aria-label={rem.done ? 'Mark incomplete' : 'Mark complete'}
                onClick={() => updateReminder(rem.id, { done: !rem.done })}
                className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                style={{
                  background: rem.done ? 'var(--green)' : 'transparent',
                  border: rem.done ? '2px solid var(--green)' : '2px solid var(--fill-strong)',
                  color: '#fff',
                }}
              >
                {rem.done && <Check size={14} strokeWidth={3} />}
              </button>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-[15px] font-medium truncate ${rem.done ? 'line-through opacity-55' : ''}`}
                >
                  {rem.title}
                </p>
                <p className="text-[12px] ms-tabular" style={{ color: 'var(--text-secondary)' }}>
                  {formatShortDate(rem.date)} · {rem.time}
                  {rem.repeat !== 'none' ? ` · Repeats ${rem.repeat}` : ''}
                </p>
              </div>
              <button
                type="button"
                aria-label={`Delete ${rem.title}`}
                onClick={() => deleteReminder(rem.id)}
                className="w-8 h-8 rounded-full flex items-center justify-center opacity-60 hover:opacity-100 cursor-pointer"
                style={{ color: 'var(--red)' }}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </div>
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[34px] font-bold tracking-tight">Reminders</h1>
        <p className="text-[15px] mt-1" style={{ color: 'var(--text-secondary)' }}>
          Daily study nudges, scheduled sessions, and upcoming deadlines.
        </p>
      </div>

      {/* Browser notification toggle + honest note */}
      <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className="ms-squircle w-10 h-10 shrink-0"
            style={{ background: 'rgba(255, 149, 0, 0.16)', color: 'var(--orange)' }}
          >
            <Bell size={19} />
          </div>
          <div>
            <p className="text-[15px] font-semibold">Browser Notifications</p>
            <p className="text-[13px] mt-0.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Status: <strong>{permission}</strong>. Browser notifications only fire when permission is granted; background delivery depends on your browser and device.
            </p>
          </div>
        </div>
        <Toggle
          checked={state.settings.notificationsEnabled && permission === 'granted'}
          onChange={handleToggleNotifications}
          ariaLabel="Enable browser notifications"
        />
      </Card>

      {/* Inline Add Reminder */}
      <Card className="p-5">
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Study System Design at 8 PM daily"
            className="ms-input sm:col-span-5"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="ms-input sm:col-span-2"
          />
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="ms-input sm:col-span-2"
          />
          <select
            value={repeat}
            onChange={(e) => setRepeat(e.target.value)}
            className="ms-input sm:col-span-2"
          >
            <option value="none">Once</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
          <Button type="submit" className="sm:col-span-1 w-full" aria-label="Add reminder">
            <Plus size={18} />
          </Button>
        </form>
      </Card>

      {overdue.length === 0 && today.length === 0 && scheduled.length === 0 && completed.length === 0 ? (
        <Card className="p-10 text-center">
          <Info size={24} className="mx-auto mb-2" style={{ color: 'var(--text-tertiary)' }} />
          <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
            No reminders yet. Add a daily study nudge above.
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          {renderGroup('Overdue', overdue, 'var(--red)')}
          {renderGroup('Today', today, 'var(--orange)')}
          {renderGroup('Scheduled', scheduled, 'var(--blue)')}
          {renderGroup('Completed', completed, 'var(--text-tertiary)')}
        </div>
      )}
    </div>
  );
}

export default RemindersPage;
