const express = require('express');
const { requireAuth } = require('../../middleware/auth');
const MyStudyState = require('./MyStudyState');

const router = express.Router();

// GET /api/mystudy/state — fetch authenticated user's synced MyStudy workspace
router.get('/state', requireAuth, async (req, res) => {
  try {
    const doc = await MyStudyState.findOne({ userId: req.user._id }).lean();
    if (!doc) {
      return res.json({ state: null, updatedAt: null });
    }
    return res.json({
      state: doc.state,
      updatedAt: doc.clientUpdatedAt || doc.updatedAt || null,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load MyStudy cloud state.' });
  }
});

// PUT /api/mystudy/state — upsert authenticated user's synced MyStudy workspace
router.put('/state', requireAuth, async (req, res) => {
  try {
    const { state, updatedAt } = req.body || {};
    if (!state || typeof state !== 'object' || Array.isArray(state)) {
      return res.status(400).json({ message: 'Invalid state payload.' });
    }

    const clientDate = updatedAt ? new Date(updatedAt) : new Date();
    const validDate = Number.isNaN(clientDate.getTime()) ? new Date() : clientDate;

    const doc = await MyStudyState.findOneAndUpdate(
      { userId: req.user._id },
      {
        $set: {
          state,
          clientUpdatedAt: validDate,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();

    return res.json({
      ok: true,
      updatedAt: doc.clientUpdatedAt || doc.updatedAt,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to save MyStudy cloud state.' });
  }
});

const MONTH_NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function computePublicStreakAndBadges(s) {
  const sessions = Array.isArray(s.studySessions) ? s.studySessions : [];
  const topics = Array.isArray(s.topics) ? s.topics : [];
  const courses = Array.isArray(s.courses) ? s.courses : [];
  const reviews = Array.isArray(s.reviews) ? s.reviews : [];
  const notes = Array.isArray(s.notes) ? s.notes : [];
  const snippets = Array.isArray(s.snippets) ? s.snippets : [];
  const resources = Array.isArray(s.resources) ? s.resources : [];
  const doubts = Array.isArray(s.doubts) ? s.doubts : [];
  const threshold = Number(s.settings?.streakThresholdMinutes) || 10;

  const minutesByDay = {};
  const qualifiedDays = new Set();
  const daysByMonth = {};
  let totalMinutes = 0;

  for (const sess of sessions) {
    const day = sess.date || (sess.createdAt ? String(sess.createdAt).slice(0, 10) : '');
    if (!day) continue;
    const mins = Number(sess.minutes) || 0;
    totalMinutes += mins;
    minutesByDay[day] = (minutesByDay[day] || 0) + mins;
    if (sess.kind === 'topic_done' || sess.kind === 'note_edit' || sess.kind === 'review') {
      qualifiedDays.add(day);
    }
  }
  for (const [day, mins] of Object.entries(minutesByDay)) {
    if (mins >= threshold) qualifiedDays.add(day);
  }
  for (const day of qualifiedDays) {
    const ym = day.slice(0, 7); // YYYY-MM
    if (!daysByMonth[ym]) daysByMonth[ym] = new Set();
    daysByMonth[ym].add(day);
  }

  // Sort qualified days ascending to compute longest streak + comeback
  const sortedDays = Array.from(qualifiedDays).sort();
  let longestStreak = 0;
  let run = 0;
  let hasComeback = false;
  let prevMs = null;
  for (const d of sortedDays) {
    const ms = Date.parse(`${d}T00:00:00Z`);
    if (prevMs !== null) {
      const diffDays = Math.round((ms - prevMs) / 86400000);
      if (diffDays === 1) {
        run += 1;
      } else {
        if (diffDays >= 5) hasComeback = true;
        run = 1;
      }
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevMs = ms;
  }

  // Current streak (from UTC today or yesterday)
  const todayUtc = new Date().toISOString().slice(0, 10);
  let cursorMs = Date.parse(`${todayUtc}T00:00:00Z`);
  if (!qualifiedDays.has(todayUtc)) {
    cursorMs -= 86400000;
  }
  let currentStreak = 0;
  while (qualifiedDays.has(new Date(cursorMs).toISOString().slice(0, 10))) {
    currentStreak += 1;
    cursorMs -= 86400000;
  }

  const topicsCompleted = topics.filter((t) => t.status === 'done').length;
  const completedCourses = courses.filter((c) => {
    const ct = topics.filter((t) => t.courseId === c.id);
    return ct.length > 0 && ct.every((t) => t.status === 'done');
  });
  const unlockMap = s.badgeUnlockDates || {};

  // Single public badge definitions matching client goals.js + expanded streak & monthly badges
  const streakDefs = [
    { id: 'streak-3', title: '3-Day Spark', desc: 'Maintain a 3-day study streak', tier: 'bronze', target: 3 },
    { id: 'streak-7', title: '7-Day Habit', desc: 'Maintain a 7-day study streak', tier: 'silver', target: 7 },
    { id: 'streak-14', title: '14-Day Momentum', desc: 'Maintain a 14-day study streak', tier: 'silver', target: 14 },
    { id: 'streak-30', title: '30-Day Discipline', desc: 'Maintain a 30-day study streak', tier: 'gold', target: 30 },
    { id: 'streak-50', title: '50-Day Focused', desc: 'Maintain a 50-day study streak', tier: 'gold', target: 50 },
    { id: 'streak-100', title: 'Centurion', desc: 'Reach a 100-day study streak', tier: 'special', target: 100 },
    { id: 'streak-200', title: '200-Day Titan', desc: 'Reach a 200-day study streak', tier: 'special', target: 200 },
    { id: 'streak-365', title: '365-Day Legend', desc: 'Study every day for a full year', tier: 'special', target: 365 },
  ];

  const achDefs = [
    { id: 'first-lesson', title: 'First Lesson', desc: 'Complete your first course lesson', tier: 'bronze', ok: topicsCompleted >= 1 },
    { id: 'first-note', title: 'First Note', desc: 'Create your first study note', tier: 'bronze', ok: notes.length >= 1 },
    { id: 'cards-10', title: 'Card Starter', desc: 'Complete 10 flashcard reviews', tier: 'bronze', ok: reviews.length >= 10 },
    { id: 'first-hour', title: 'Deep Focus', desc: 'Log 60 total study minutes', tier: 'bronze', ok: totalMinutes >= 60 },
    { id: 'comeback', title: 'Comeback', desc: 'Return after a break and keep going', tier: 'silver', ok: hasComeback },
    { id: 'notes-3', title: 'Note Taker', desc: 'Write 3 standalone study notes', tier: 'silver', ok: notes.length >= 3 },
    { id: 'snippets-5', title: 'Snippet Collector', desc: 'Save 5 reusable code snippets', tier: 'silver', ok: snippets.length >= 5 },
    { id: 'resources-5', title: 'Bookworm', desc: 'Save 5 learning resources', tier: 'silver', ok: resources.length >= 5 },
    { id: 'doubts-3', title: 'Doubt Buster', desc: 'Resolve 3 flagged video doubts', tier: 'silver', ok: doubts.filter((d) => d.resolved).length >= 3 },
    { id: 'deep-10h', title: 'Marathon', desc: 'Log 10 total study hours', tier: 'gold', ok: totalMinutes >= 600 },
    { id: 'course-done', title: 'Course Complete', desc: 'Complete every lesson in a course', tier: 'gold', ok: completedCourses.length >= 1 },
    { id: 'cards-100', title: 'Card Master', desc: 'Complete 100 flashcard reviews', tier: 'special', ok: reviews.length >= 100 },
  ];

  const earnedBadges = [];
  for (const d of streakDefs) {
    if (longestStreak >= d.target) {
      earnedBadges.push({
        id: d.id,
        title: d.title,
        desc: d.desc,
        category: 'Streaks',
        tier: d.tier,
        unlockedAt: unlockMap[d.id] || null,
      });
    }
  }
  for (const d of achDefs) {
    if (d.ok) {
      earnedBadges.push({
        id: d.id,
        title: d.title,
        desc: d.desc,
        category: 'Achievements',
        tier: d.tier,
        unlockedAt: unlockMap[d.id] || null,
      });
    }
  }

  // Monthly badges: 20+ active days in a calendar month
  const monthlyBadges = Object.entries(daysByMonth)
    .filter(([, daySet]) => daySet.size >= 20)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([ym, daySet]) => {
      const [yearStr, mStr] = ym.split('-');
      const mIdx = Math.max(0, Math.min(11, Number(mStr) - 1));
      return {
        id: `month-${ym}`,
        title: `${MONTH_NAMES[mIdx]} ${yearStr}`,
        desc: `Studied on ${daySet.size} days in ${MONTH_NAMES[mIdx]} ${yearStr}`,
        monthShort: MONTH_NAMES[mIdx],
        year: Number(yearStr),
        daysStudied: daySet.size,
        tier: 'special',
        isMonthly: true,
        unlockedAt: `${ym}-20`,
      };
    });

  // Public safe recent activity timeline (last 5 events — zero private text!)
  const recentActivity = [];
  for (const b of earnedBadges.slice(-3)) {
    recentActivity.push({
      id: `act-badge-${b.id}`,
      type: 'badge',
      label: `Earned "${b.title}" badge`,
      date: b.unlockedAt || todayUtc,
    });
  }
  for (const c of completedCourses.slice(-2)) {
    recentActivity.push({
      id: `act-course-${c.id}`,
      type: 'course',
      label: `Completed course "${c.title}"`,
      date: c.updatedAt || todayUtc,
    });
  }
  if (currentStreak >= 3) {
    recentActivity.push({
      id: 'act-streak',
      type: 'streak',
      label: `Active ${currentStreak}-day study streak`,
      date: todayUtc,
    });
  }

  return {
    minutesByDay,
    totalMinutes,
    currentStreak,
    longestStreak,
    activeDays: qualifiedDays.size,
    topicsCompleted,
    coursesCompleted: completedCourses.length,
    earnedBadges,
    monthlyBadges,
    recentActivity: recentActivity
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
      .slice(0, 5),
  };
}

// GET /api/mystudy/public/:username — strictly whitelisted public profile read-only endpoint.
// Never exposes notes, files, Drive, reminders, email, or any private data.
router.get('/public/:username', async (req, res) => {
  try {
    const uname = String(req.params.username || '').trim().toLowerCase();
    if (!/^[a-z0-9_]{3,24}$/.test(uname)) {
      return res.status(404).json({ message: 'Profile not found.' });
    }

    const doc = await MyStudyState.findOne({
      'state.profile.username': uname,
      'state.profile.isPublic': true,
    }).lean();

    if (!doc || !doc.state?.profile) {
      return res.status(404).json({ message: 'Profile not found or private.' });
    }

    const s = doc.state;
    const p = s.profile;
    const fields = p.publicFields || {};
    const computed = computePublicStreakAndBadges(s);

    const payload = {
      username: p.username,
      allowIndexing: Boolean(p.allowIndexing),
      joinedAt: p.joinedAt || doc.createdAt,
      theme: s.settings?.theme || 'system',
      timeZone: s.settings?.timezone || 'Asia/Kolkata',
      publicFields: {
        avatar: fields.avatar !== false,
        name: fields.name !== false,
        bio: fields.bio !== false,
        badges: fields.badges !== false,
        heatmap: fields.heatmap !== false,
        courses: fields.courses !== false,
      },
      // Safe aggregate stats
      stats: {
        currentStreak: computed.currentStreak,
        longestStreak: computed.longestStreak,
        totalMinutes: computed.totalMinutes,
        topicsCompleted: computed.topicsCompleted,
        coursesCompleted: computed.coursesCompleted,
        badgesEarned: computed.earnedBadges.length + computed.monthlyBadges.length,
        activeDays: computed.activeDays,
      },
      recentActivity: computed.recentActivity,
    };

    if (payload.publicFields.name) payload.displayName = p.displayName || p.username;
    if (payload.publicFields.bio) {
      payload.bio = p.bio || '';
      payload.location = p.location || '';
      payload.links = p.links || {};
    }
    if (payload.publicFields.avatar) {
      payload.avatarType = p.avatarType || 'preset';
      payload.avatarPreset = p.avatarPreset || 'memo-panda';
      payload.avatarDataUrl = p.avatarDataUrl || '';
    }
    if (payload.publicFields.badges) {
      payload.pinnedBadgeIds = Array.isArray(p.pinnedBadgeIds) ? p.pinnedBadgeIds.slice(0, 3) : [];
      payload.badgeUnlockDates = s.badgeUnlockDates || {};
      payload.earnedBadges = computed.earnedBadges;
      payload.monthlyBadges = computed.monthlyBadges;
    }
    if (payload.publicFields.heatmap) {
      payload.minutesByDay = computed.minutesByDay;
    }
    if (payload.publicFields.courses) {
      payload.courses = (s.courses || [])
        .map((c) => {
          const ct = (s.topics || []).filter((t) => t.courseId === c.id);
          const doneTopics = ct.filter((t) => t.status === 'done').length;
          return {
            id: c.id,
            title: c.title,
            emoji: c.emoji,
            color: c.color,
            totalTopics: ct.length,
            doneTopics,
            pct: ct.length ? Math.round((doneTopics / ct.length) * 100) : 0,
          };
        })
        .sort((a, b) => b.pct - a.pct);
    }

    return res.json(payload);
  } catch {
    return res.status(500).json({ message: 'Failed to load public profile.' });
  }
});

// GET /api/mystudy/public-badge/:token — opt-in single badge share endpoint (<username>:<badgeId>).
// Exposes ONLY that badge, the owner's display name, and earned date.
router.get('/public-badge/:token', async (req, res) => {
  try {
    const raw = String(req.params.token || '').trim().toLowerCase();
    const [uname, badgeId] = raw.split('--');
    if (!uname || !badgeId || !/^[a-z0-9_]{3,24}$/.test(uname)) {
      return res.status(404).json({ message: 'Badge share not found.' });
    }
    const doc = await MyStudyState.findOne({
      'state.profile.username': uname,
      'state.profile.isPublic': true,
    }).lean();
    if (!doc || !doc.state?.profile) {
      return res.status(404).json({ message: 'Badge share not available.' });
    }
    const computed = computePublicStreakAndBadges(doc.state);
    const allBadges = [...computed.earnedBadges, ...computed.monthlyBadges];
    const match = allBadges.find((b) => b.id.toLowerCase() === badgeId);
    if (!match) {
      return res.status(404).json({ message: 'Badge not earned or not public.' });
    }
    return res.json({
      badge: match,
      ownerName: doc.state.profile.displayName || uname,
      username: uname,
      theme: doc.state.settings?.theme || 'system',
    });
  } catch {
    return res.status(500).json({ message: 'Failed to load shared badge.' });
  }
});

module.exports = router;
