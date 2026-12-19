// Weekly goals, streak freeze / rest-day calculation, weekly recap, and badges engine.

import { addDays, DEFAULT_TIMEZONE, getLocalDateKey } from './dateUtils.js';

/**
 * Computes streak stats including 1 free freeze/week (auto-applied on a missed day)
 * and planned rest days (0-6 weekdays, where 0=Sunday).
 */
export function computeEnhancedStreak({
  sessions = [],
  thresholdMinutes = 10,
  timeZone = DEFAULT_TIMEZONE,
  freezeEnabled = true,
  freezesPerWeek = 1,
  restWeekdays = [], // e.g. [0] for Sunday
  manualFreezeDays = [],
}) {
  const minutesByDay = {};
  const qualifiedDays = new Set();

  for (const s of sessions) {
    const key = s.date || getLocalDateKey(new Date(s.createdAt || Date.now()), timeZone);
    minutesByDay[key] = (minutesByDay[key] || 0) + (Number(s.minutes) || 0);
    if (s.kind === 'topic_done' || s.kind === 'note_edit' || s.kind === 'review') {
      qualifiedDays.add(key);
    }
  }
  for (const [day, mins] of Object.entries(minutesByDay)) {
    if (mins >= thresholdMinutes) qualifiedDays.add(day);
  }

  const todayKey = getLocalDateKey(new Date(), timeZone);
  const studiedToday = qualifiedDays.has(todayKey);
  const restSet = new Set(restWeekdays);
  const freezeUsedDays = new Set(manualFreezeDays);
  const freezesUsedByWeek = {};

  const getWeekBucket = (dateKey) => {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    const dayOfWeek = dt.getUTCDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    dt.setUTCDate(dt.getUTCDate() + mondayOffset);
    return dt.toISOString().slice(0, 10);
  };

  const isRestDay = (dateKey) => {
    const [y, m, d] = dateKey.split('-').map(Number);
    const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    return restSet.has(wd);
  };

  // Walk backward from today (or yesterday if today hasn't qualified yet)
  let currentStreak = 0;
  let freezeAppliedRecently = false;
  let cursor = studiedToday ? todayKey : addDays(todayKey, -1);

  for (let steps = 0; steps < 730; steps++) {
    if (qualifiedDays.has(cursor)) {
      currentStreak++;
      cursor = addDays(cursor, -1);
      continue;
    }

    if (isRestDay(cursor)) {
      // Planned rest day does not break streak or add a day
      cursor = addDays(cursor, -1);
      continue;
    }

    if (freezeEnabled) {
      const weekKey = getWeekBucket(cursor);
      const used = freezesUsedByWeek[weekKey] || 0;
      if (freezeUsedDays.has(cursor) || used < freezesPerWeek) {
        if (!freezeUsedDays.has(cursor)) {
          freezesUsedByWeek[weekKey] = used + 1;
          freezeUsedDays.add(cursor);
        }
        // Only apply a freeze if there is an actual qualified day before it
        const prevQualified = qualifiedDays.has(addDays(cursor, -1));
        if (prevQualified) {
          freezeAppliedRecently = freezeAppliedRecently || cursor === addDays(todayKey, -1);
          cursor = addDays(cursor, -1);
          continue;
        }
      }
    }

    break;
  }

  return {
    todayKey,
    studiedToday,
    currentStreak,
    freezeUsedDays: Array.from(freezeUsedDays),
    freezeAppliedRecently,
    minutesByDay,
    qualifiedDays,
  };
}

/**
 * Computes weekly goal progress for a given week offset (0 = current week, -1 = last week).
 */
export function computeWeeklyGoalProgress({
  sessions = [],
  topics = [],
  reviews = [],
  goals = { minutes: 300, topics: 5, cards: 50 },
  weekOffset = 0,
  timeZone = DEFAULT_TIMEZONE,
}) {
  const todayKey = getLocalDateKey(new Date(), timeZone);
  const [y, m, d] = todayKey.split('-').map(Number);
  const todayUtc = new Date(Date.UTC(y, m - 1, d));
  const dow = todayUtc.getUTCDay(); // 0=Sun
  const startOffset = (dow === 0 ? -6 : 1 - dow) + weekOffset * 7;
  const startKey = addDays(todayKey, startOffset);
  const endKey = addDays(startKey, 6);

  let minutes = 0;
  let topicsDone = 0;
  let cardsReviewed = 0;
  const dailyMinutes = {};

  for (let i = 0; i < 7; i++) {
    dailyMinutes[addDays(startKey, i)] = 0;
  }

  for (const s of sessions) {
    if (s.date >= startKey && s.date <= endKey) {
      const mins = Number(s.minutes) || 0;
      minutes += mins;
      dailyMinutes[s.date] = (dailyMinutes[s.date] || 0) + mins;
      if (s.kind === 'topic_done') topicsDone++;
    }
  }

  for (const r of reviews) {
    const rDate = r.date || (r.reviewedAt ? getLocalDateKey(new Date(r.reviewedAt), timeZone) : '');
    if (rDate >= startKey && rDate <= endKey) cardsReviewed++;
  }

  // Fallback count if topics marked done without session event
  if (topicsDone === 0 && weekOffset === 0) {
    topicsDone = topics.filter((t) => {
      if (t.status !== 'done' || !t.updatedAt) return false;
      const tk = getLocalDateKey(new Date(t.updatedAt), timeZone);
      return tk >= startKey && tk <= endKey;
    }).length;
  }

  let bestDay = null;
  let bestDayMinutes = 0;
  for (const [day, mins] of Object.entries(dailyMinutes)) {
    if (mins > bestDayMinutes) {
      bestDayMinutes = mins;
      bestDay = day;
    }
  }

  const targetMinutes = Math.max(1, Number(goals.minutes) || 300);
  const targetTopics = Math.max(1, Number(goals.topics) || 5);
  const targetCards = Math.max(1, Number(goals.cards) || 50);

  return {
    startKey,
    endKey,
    minutes,
    topicsDone,
    cardsReviewed,
    bestDay,
    bestDayMinutes,
    dailyMinutes,
    minutesPct: Math.min(100, Math.round((minutes / targetMinutes) * 100)),
    topicsPct: Math.min(100, Math.round((topicsDone / targetTopics) * 100)),
    cardsPct: Math.min(100, Math.round((cardsReviewed / targetCards) * 100)),
    targets: { minutes: targetMinutes, topics: targetTopics, cards: targetCards },
  };
}

/**
 * Evaluates milestone badges with live progress, categories, rarity, XP rewards,
 * and deep links so every badge is fully functional and wired to real app state.
 */
export function evaluateBadges(state, stats) {
  const totalReviews = (state.reviews || []).length;
  const totalMinutes = stats?.totalMinutes || 0;
  const longestStreak = stats?.longestStreak || 0;
  const topicsCompleted = stats?.topicsCompleted || 0;
  const notesCount = (state.notes || []).length;
  const snippetsCount = (state.snippets || []).length;
  const resourcesCount = (state.resources || []).length;
  const resolvedDoubts = (state.doubts || []).filter((d) => d.resolved).length;
  const completedCourses = (state.courses || []).filter((c) => {
    const ct = (state.topics || []).filter((t) => t.courseId === c.id);
    return ct.length > 0 && ct.every((t) => t.status === 'done');
  }).length;
  const weekly = computeWeeklyGoalProgress({
    sessions: state.studySessions,
    topics: state.topics,
    reviews: state.reviews,
    goals: state.weeklyGoals,
    timeZone: state.settings?.timezone,
  });

  const unlockedAtMap = state.badgeUnlockDates || {};

  const defs = [
    {
      id: 'streak-3',
      title: '3-Day Spark',
      desc: 'Maintain a 3-day study streak',
      emoji: '🔥',
      category: 'Streaks',
      rarity: 'Common',
      xp: 50,
      current: longestStreak,
      target: 3,
      unit: 'days',
      ctaLabel: 'Log Study Time',
      ctaPath: '/mystudy',
    },
    {
      id: 'streak-7',
      title: '7-Day Habit',
      desc: 'Maintain a 7-day study streak',
      emoji: '⚡',
      category: 'Streaks',
      rarity: 'Rare',
      xp: 120,
      current: longestStreak,
      target: 7,
      unit: 'days',
      ctaLabel: 'Open Today',
      ctaPath: '/mystudy',
    },
    {
      id: 'streak-30',
      title: '30-Day Discipline',
      desc: 'Maintain a 30-day study streak',
      emoji: '🏆',
      category: 'Streaks',
      rarity: 'Epic',
      xp: 350,
      current: longestStreak,
      target: 30,
      unit: 'days',
      ctaLabel: 'Open Calendar',
      ctaPath: '/mystudy/calendar',
    },
    {
      id: 'streak-100',
      title: 'Centurion',
      desc: 'Reach a 100-day study streak',
      emoji: '👑',
      category: 'Streaks',
      rarity: 'Legendary',
      xp: 1000,
      current: longestStreak,
      target: 100,
      unit: 'days',
      ctaLabel: 'View Recap',
      ctaPath: '/mystudy/recap',
    },
    {
      id: 'first-hour',
      title: 'First Hour',
      desc: 'Log 60 total study minutes',
      emoji: '⏳',
      category: 'Consistency',
      rarity: 'Common',
      xp: 60,
      current: totalMinutes,
      target: 60,
      unit: 'min',
      ctaLabel: 'Start Timer',
      ctaPath: '/mystudy',
    },
    {
      id: 'week-10h',
      title: '10-Hour Week',
      desc: 'Log 10 hours in a single week',
      emoji: '⏱️',
      category: 'Consistency',
      rarity: 'Epic',
      xp: 300,
      current: weekly.minutes,
      target: 600,
      unit: 'min',
      ctaLabel: 'Weekly Recap',
      ctaPath: '/mystudy/recap',
    },
    {
      id: 'deep-10h',
      title: 'Deep Learner',
      desc: 'Log 600 total study minutes (10 hrs)',
      emoji: '🚀',
      category: 'Consistency',
      rarity: 'Rare',
      xp: 220,
      current: totalMinutes,
      target: 600,
      unit: 'min',
      ctaLabel: 'View Analytics',
      ctaPath: '/mystudy/analytics',
    },
    {
      id: 'first-lesson',
      title: 'Momentum Starter',
      desc: 'Complete your first course lesson',
      emoji: '✅',
      category: 'Mastery',
      rarity: 'Common',
      xp: 40,
      current: topicsCompleted,
      target: 1,
      unit: 'lessons',
      ctaLabel: 'Open Courses',
      ctaPath: '/mystudy/courses',
    },
    {
      id: 'course-done',
      title: 'Course Finisher',
      desc: 'Complete every lesson in a course',
      emoji: '🎓',
      category: 'Mastery',
      rarity: 'Epic',
      xp: 400,
      current: completedCourses,
      target: 1,
      unit: 'course',
      ctaLabel: 'View Courses',
      ctaPath: '/mystudy/courses',
    },
    {
      id: 'cards-10',
      title: 'Recall Rookie',
      desc: 'Complete 10 flashcard reviews',
      emoji: '🃏',
      category: 'Mastery',
      rarity: 'Common',
      xp: 80,
      current: totalReviews,
      target: 10,
      unit: 'reviews',
      ctaLabel: 'Review Cards',
      ctaPath: '/mystudy/flashcards',
    },
    {
      id: 'cards-100',
      title: 'Memory Master',
      desc: 'Complete 100 flashcard reviews',
      emoji: '🧠',
      category: 'Mastery',
      rarity: 'Legendary',
      xp: 600,
      current: totalReviews,
      target: 100,
      unit: 'reviews',
      ctaLabel: 'Review Cards',
      ctaPath: '/mystudy/flashcards',
    },
    {
      id: 'notes-3',
      title: 'Second Brain',
      desc: 'Write 3 standalone study notes',
      emoji: '📝',
      category: 'Library',
      rarity: 'Common',
      xp: 60,
      current: notesCount,
      target: 3,
      unit: 'notes',
      ctaLabel: 'Open Notes',
      ctaPath: '/mystudy/notes',
    },
    {
      id: 'snippets-5',
      title: 'Snippet Collector',
      desc: 'Save 5 reusable code snippets',
      emoji: '💻',
      category: 'Library',
      rarity: 'Rare',
      xp: 120,
      current: snippetsCount,
      target: 5,
      unit: 'snippets',
      ctaLabel: 'Open Snippets',
      ctaPath: '/mystudy/tools',
    },
    {
      id: 'resources-5',
      title: 'Resource Curator',
      desc: 'Save 5 learning resources or links',
      emoji: '📚',
      category: 'Library',
      rarity: 'Rare',
      xp: 100,
      current: resourcesCount,
      target: 5,
      unit: 'links',
      ctaLabel: 'Open Resources',
      ctaPath: '/mystudy/tools',
    },
    {
      id: 'doubts-3',
      title: 'Doubt Buster',
      desc: 'Resolve 3 flagged video doubts',
      emoji: '💡',
      category: 'Mastery',
      rarity: 'Rare',
      xp: 140,
      current: resolvedDoubts,
      target: 3,
      unit: 'doubts',
      ctaLabel: 'Open Doubts',
      ctaPath: '/mystudy/tools',
    },
  ];

  return defs.map((b) => {
    const unlocked = b.current >= b.target;
    return {
      ...b,
      currentClamped: Math.min(b.current, b.target),
      pct: Math.min(100, Math.round((b.current / b.target) * 100)),
      unlocked,
      unlockedAt: unlocked ? unlockedAtMap[b.id] || null : null,
    };
  });
}

/**
 * Calculates total XP and current Study Level from badges and live activity.
 */
export function computeLevelFromActivity(badges = [], stats = {}, reviewsCount = 0) {
  const badgeXp = badges.filter((b) => b.unlocked).reduce((sum, b) => sum + (b.xp || 0), 0);
  const studyXp = (stats?.totalMinutes || 0) * 2;
  const topicXp = (stats?.topicsCompleted || 0) * 35;
  const reviewXp = reviewsCount * 5;
  const totalXp = badgeXp + studyXp + topicXp + reviewXp;

  // Smooth progressive leveling curve: 250 XP per level scaling slightly
  const levelSize = 250;
  const level = Math.floor(totalXp / levelSize) + 1;
  const xpInLevel = totalXp % levelSize;
  const pctToNext = Math.round((xpInLevel / levelSize) * 100);

  return {
    totalXp,
    level,
    xpInLevel,
    xpForNext: levelSize,
    pctToNext,
    badgeXp,
  };
}
