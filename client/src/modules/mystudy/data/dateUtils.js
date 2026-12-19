// Local timezone date utilities (default: Asia/Kolkata) & streak engine

export const DEFAULT_TIMEZONE = 'Asia/Kolkata';

/**
 * Returns YYYY-MM-DD in the given IANA timezone.
 */
export function getLocalDateKey(date = new Date(), timeZone = DEFAULT_TIMEZONE) {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    return `${y}-${m}-${d}`;
  } catch {
    const d = new Date(date);
    return d.toISOString().slice(0, 10);
  }
}

export function getGreeting(timeZone = DEFAULT_TIMEZONE) {
  try {
    const hour = Number(
      new Intl.DateTimeFormat('en-US', {
        timeZone,
        hour: 'numeric',
        hour12: false,
      }).format(new Date())
    );
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  } catch {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }
}

export function addDays(dateKey, delta) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
}

export function formatShortDate(dateKey) {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export function formatDuration(seconds = 0) {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Computes study day map, current streak, longest streak, and totals.
 * A day qualifies if: minutes >= threshold OR completed topic OR note edited.
 */
export function computeStudyStats({
  sessions = [],
  topics = [],
  thresholdMinutes = 10,
  timeZone = DEFAULT_TIMEZONE,
}) {
  const minutesByDay = {};
  const qualifiedDays = new Set();

  for (const s of sessions) {
    const key = s.date || getLocalDateKey(new Date(s.createdAt || Date.now()), timeZone);
    minutesByDay[key] = (minutesByDay[key] || 0) + (Number(s.minutes) || 0);
    if (s.kind === 'topic_done' || s.kind === 'note_edit') {
      qualifiedDays.add(key);
    }
  }

  for (const [day, mins] of Object.entries(minutesByDay)) {
    if (mins >= thresholdMinutes) qualifiedDays.add(day);
  }

  const todayKey = getLocalDateKey(new Date(), timeZone);
  const studiedToday = qualifiedDays.has(todayKey);
  const todayMinutes = minutesByDay[todayKey] || 0;

  // Current streak (keeps streak alive if yesterday qualified and today hasn't yet)
  let currentStreak = 0;
  let cursor = studiedToday ? todayKey : addDays(todayKey, -1);
  while (qualifiedDays.has(cursor)) {
    currentStreak++;
    cursor = addDays(cursor, -1);
  }

  // Longest streak across all qualified days
  const sorted = Array.from(qualifiedDays).sort();
  let longestStreak = 0;
  let run = 0;
  let prev = null;
  for (const d of sorted) {
    if (prev && addDays(prev, 1) === d) {
      run++;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prev = d;
  }

  const totalMinutes = Object.values(minutesByDay).reduce((sum, n) => sum + n, 0);
  const topicsCompleted = topics.filter((t) => t.status === 'done').length;

  // Last 7 days bar chart data
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const key = addDays(todayKey, -i);
    const [y, m, d] = key.split('-').map(Number);
    const label = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(
      new Date(Date.UTC(y, m - 1, d))
    );
    last7Days.push({ date: key, label, minutes: minutesByDay[key] || 0 });
  }

  return {
    todayKey,
    studiedToday,
    todayMinutes,
    currentStreak,
    longestStreak,
    totalMinutes,
    totalHours: Number((totalMinutes / 60).toFixed(1)),
    topicsCompleted,
    minutesByDay,
    qualifiedDays,
    last7Days,
  };
}
