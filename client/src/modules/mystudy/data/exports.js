// CSV export (Power BI / Python friendly), .ics calendar export, and safe URL validation.

export function sanitizeUrl(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  try {
    const u = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (u.protocol === 'http:' || u.protocol === 'https:') {
      return u.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function getDomainFavicon(rawUrl) {
  const safe = sanitizeUrl(rawUrl);
  if (!safe) return null;
  try {
    const host = new URL(safe).hostname;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
  } catch {
    return null;
  }
}

export function exportSessionsToCsv(sessions = [], topics = [], courses = []) {
  const topicMap = new Map(topics.map((t) => [t.id, t]));
  const courseMap = new Map(courses.map((c) => [c.id, c]));

  const header = ['date', 'minutes', 'kind', 'topic', 'course', 'created_at'];
  const rows = sessions.map((s) => {
    const topic = s.topicId ? topicMap.get(s.topicId) : null;
    const course = topic ? courseMap.get(topic.courseId) : null;
    const cells = [
      s.date || '',
      s.minutes ?? 0,
      s.kind || 'study',
      topic?.name || '',
      course?.title || '',
      s.createdAt || '',
    ];
    return cells.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',');
  });

  const csv = [header.join(','), ...rows].join('\n');
  triggerDownload(csv, `mystudy-sessions-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8');
}

export function exportCalendarToIcs({ sessions = [], reminders = [], countdowns = [] }) {
  const esc = (s = '') => String(s).replace(/[,;\\]/g, '\\$&').replace(/\n/g, '\\n');
  const toIcsDate = (dateKey) => (dateKey || '').replace(/-/g, '');
  const uid = () => `${Math.random().toString(36).slice(2)}@httptechnex-mystudy`;

  const events = [];

  for (const r of reminders) {
    if (!r.date) continue;
    const hhmm = (r.time || '20:00').replace(':', '');
    events.push([
      'BEGIN:VEVENT',
      `UID:${uid()}`,
      `DTSTART:${toIcsDate(r.date)}T${hhmm}00`,
      `DURATION:PT30M`,
      `SUMMARY:${esc(r.title)}`,
      r.repeat === 'daily' ? 'RRULE:FREQ=DAILY' : r.repeat === 'weekly' ? 'RRULE:FREQ=WEEKLY' : null,
      'END:VEVENT',
    ].filter(Boolean).join('\r\n'));
  }

  for (const c of countdowns) {
    if (!c.date) continue;
    events.push([
      'BEGIN:VEVENT',
      `UID:${uid()}`,
      `DTSTART;VALUE=DATE:${toIcsDate(c.date)}`,
      `SUMMARY:${esc(`Target: ${c.title}`)}`,
      'END:VEVENT',
    ].join('\r\n'));
  }

  for (const s of sessions.filter((x) => (x.minutes || 0) > 0)) {
    if (!s.date) continue;
    events.push([
      'BEGIN:VEVENT',
      `UID:${uid()}`,
      `DTSTART;VALUE=DATE:${toIcsDate(s.date)}`,
      `SUMMARY:${esc(`Studied ${s.minutes} min (${s.kind || 'study'})`)}`,
      'END:VEVENT',
    ].join('\r\n'));
  }

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HttpTechNex//MyStudy//EN',
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');

  triggerDownload(ics, `mystudy-calendar-${new Date().toISOString().slice(0, 10)}.ics`, 'text/calendar;charset=utf-8');
}

export function exportAllToMarkdown(state) {
  const parts = [`# MyStudy Export (${new Date().toISOString().slice(0, 10)})`, ''];
  for (const c of state.courses || []) {
    parts.push(`## ${c.emoji} ${c.title}`);
    const topics = (state.topics || []).filter((t) => t.courseId === c.id);
    for (const t of topics) {
      parts.push(`- [${t.status === 'done' ? 'x' : ' '}] **${t.name}** ${t.videoUrl ? `([Video](${t.videoUrl}))` : ''}`);
      if (t.notesMarkdown) parts.push(`\n  ${t.notesMarkdown.replace(/\n/g, '\n  ')}\n`);
    }
    parts.push('');
  }
  if ((state.notes || []).length) {
    parts.push('## Standalone Notes');
    for (const n of state.notes) {
      parts.push(`### ${n.title}\n${n.markdown || ''}\n`);
    }
  }
  triggerDownload(parts.join('\n'), `mystudy-notes-${new Date().toISOString().slice(0, 10)}.md`, 'text/markdown;charset=utf-8');
}

function triggerDownload(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
