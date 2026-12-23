import test from 'node:test';
import assert from 'node:assert/strict';
import { scheduleSM2, parseFlashcardsFromMarkdown } from '../srs.js';
import { computeEnhancedStreak, computeWeeklyGoalProgress } from '../goals.js';
import { getLocalDateKey } from '../dateUtils.js';
import {
  getDayIndex,
  LocalProvider,
  msUntilNextMidnight,
  resolveDailyWallpaper,
} from '../wallpaperProviders.js';
import { BUNDLED_QUOTES, getDailyQuote } from '../quotes.js';
import { getBadgeTier, validateUrl, validateUsername } from '../profile.js';

test('SM-2: Good progression 1 -> 6 -> scaled by ease', () => {
  const now = new Date('2026-12-19T12:00:00Z');
  const r1 = scheduleSM2({ ease: 2.5, intervalDays: 0, repetitions: 0 }, 3, now);
  assert.equal(r1.intervalDays, 1);
  assert.equal(r1.repetitions, 1);

  const r2 = scheduleSM2(r1, 3, now);
  assert.equal(r2.intervalDays, 6);
  assert.equal(r2.repetitions, 2);

  const r3 = scheduleSM2(r2, 3, now);
  assert.equal(r3.intervalDays, 15);
  assert.equal(r3.repetitions, 3);
});

test('SM-2: Again resets repetitions and lowers ease clamped at 1.3', () => {
  const res = scheduleSM2({ ease: 1.35, intervalDays: 20, repetitions: 4 }, 1);
  assert.equal(res.repetitions, 0);
  assert.equal(res.intervalDays, 1);
  assert.equal(res.ease, 1.3);
});

test('SM-2: parses Q:: A:: flashcards from markdown', () => {
  const cards = parseFlashcardsFromMarkdown('Q:: What is TCP?\nA:: Reliable transport protocol');
  assert.equal(cards.length, 1);
  assert.equal(cards[0].front, 'What is TCP?');
  assert.equal(cards[0].back, 'Reliable transport protocol');
});

test('Streak: Asia/Kolkata date key works consistently', () => {
  const key = getLocalDateKey(new Date('2026-12-19T19:00:00Z'), 'Asia/Kolkata');
  assert.equal(key, '2026-12-20');
});

test('Streak: auto-applies free weekly freeze on a single missed day', () => {
  const today = getLocalDateKey(new Date(), 'Asia/Kolkata');
  const d = (offset) => {
    const [y, m, day] = today.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, day + offset)).toISOString().slice(0, 10);
  };
  const sessions = [
    { date: d(0), minutes: 20, kind: 'video' },
    // d(-1) intentionally missed -> covered by freeze
    { date: d(-2), minutes: 25, kind: 'video' },
  ];
  const res = computeEnhancedStreak({
    sessions,
    thresholdMinutes: 10,
    timeZone: 'Asia/Kolkata',
    freezeEnabled: true,
    freezesPerWeek: 1,
    restWeekdays: [],
  });
  assert.equal(res.currentStreak, 2);
  assert.equal(res.freezeAppliedRecently, true);
});

test('Weekly goals: computes minutes, topics, and cards progress percentages', () => {
  const today = getLocalDateKey(new Date(), 'Asia/Kolkata');
  const progress = computeWeeklyGoalProgress({
    sessions: [
      { date: today, minutes: 150, kind: 'video' },
      { date: today, minutes: 0, kind: 'topic_done' },
    ],
    topics: [],
    reviews: [{ date: today, rating: 3 }],
    goals: { minutes: 300, topics: 5, cards: 10 },
    weekOffset: 0,
    timeZone: 'Asia/Kolkata',
  });
  assert.equal(progress.minutesPct, 50);
  assert.equal(progress.topicsPct, 20);
  assert.equal(progress.cardsPct, 10);
});

test('Wallpaper: day index is deterministic from 2024-01-01', () => {
  assert.equal(getDayIndex('2024-01-01'), 0);
  assert.equal(getDayIndex('2024-01-02'), 1);
  assert.equal(getDayIndex('2024-01-11'), 10);
});

test('Wallpaper: msUntilNextMidnight returns positive duration in Asia/Kolkata', () => {
  const ms = msUntilNextMidnight(new Date('2026-12-19T18:00:00Z'), 'Asia/Kolkata'); // 23:30 IST
  assert.ok(ms > 29 * 60 * 1000 && ms <= 31 * 60 * 1000, `expected ~30m, got ${ms}ms`);
});

test('Wallpaper: falls back silently to LocalProvider when API fails', async () => {
  const failingProvider = {
    id: 'failing',
    async getDaily() {
      throw new Error('Network down');
    },
  };
  const wp = await resolveDailyWallpaper({
    dateKey: '2026-12-19',
    category: 'nature',
    provider: failingProvider,
    fallbackProvider: LocalProvider,
    storage: null,
  });
  assert.equal(wp.provider, 'local');
  assert.ok(wp.gradient);
});

test('Quotes: bundles 365+ quotes and selects deterministically by date', () => {
  assert.ok(BUNDLED_QUOTES.length >= 365, `expected >=365 quotes, got ${BUNDLED_QUOTES.length}`);
  const q1 = getDailyQuote({ dateKey: '2026-12-19' });
  const q2 = getDailyQuote({ dateKey: '2026-12-19' });
  const qNext = getDailyQuote({ dateKey: '2026-12-20' });
  assert.equal(q1.id, q2.id);
  assert.notEqual(q1.id, qNext.id);
});

test('Profile: validateUsername accepts valid handles and rejects invalid or reserved ones', () => {
  assert.equal(validateUsername('tanish_01').ok, true);
  assert.equal(validateUsername('ab').ok, false);
  assert.equal(validateUsername('bad-handle!').ok, false);
  assert.equal(validateUsername('admin').ok, false);
  assert.equal(validateUsername('mystudy').ok, false);
  assert.equal(validateUsername('').ok, true); // empty clears username
});

test('Profile: validateUrl accepts http/https and rejects javascript URLs', () => {
  assert.equal(validateUrl('https://github.com/thetanish1').ok, true);
  assert.equal(validateUrl('http://example.com').ok, true);
  assert.equal(validateUrl('javascript:alert(1)').ok, false);
  assert.equal(validateUrl('not-a-url').ok, false);
  assert.equal(validateUrl('').ok, true);
});

test('Profile: getBadgeTier maps rarities to bronze/silver/gold/special', () => {
  assert.equal(getBadgeTier('Common').id, 'bronze');
  assert.equal(getBadgeTier('Rare').id, 'silver');
  assert.equal(getBadgeTier('Epic').id, 'gold');
  assert.equal(getBadgeTier('Legendary').id, 'special');
  assert.equal(getBadgeTier('Unknown').id, 'bronze');
});
