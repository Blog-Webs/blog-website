import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Bell, Brain, CheckCircle2, Clock, Play, Snowflake } from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { formatDuration, formatShortDate } from '../data/dateUtils';
import { getDailyQuote } from '../data/quotes';
import { getYouTubeThumbnail } from '../data/youtube';
import { listItemVariants } from '../config/motion';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { ActivityRings, ProgressRing } from '../components/ui/ProgressRing';
import { TelegramEmoji } from '../components/ui/TelegramEmoji';
import DailyWallpaper from '../components/ui/DailyWallpaper';
import AmbientSnowfall from '../components/ui/AmbientSnowfall';
import GreetingClock from '../components/ui/GreetingClock';
import DailyQuote from '../components/ui/DailyQuote';
import StreakFlame from '../components/ui/StreakFlame';
import Heatmap from '../components/ui/Heatmap';
import PomodoroTimer from '../components/timer/PomodoroTimer';
import { useToast } from '../components/ui/Toast';

export function TodayDashboard() {
  const {
    state,
    stats,
    user,
    logStudySession,
    updateReminder,
    setDailyIntention,
    setDailyReflection,
    updateSettings,
  } = useMyStudy();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [intentionDraft, setIntentionDraft] = useState('');
  const [reflectionDraft, setReflectionDraft] = useState('');
  const [mood, setMood] = useState(4);
  const [cleanView, setCleanView] = useState(false);
  const [activeWallpaper, setActiveWallpaper] = useState(null);
  const [quoteOffset, setQuoteOffset] = useState(0);

  // Keyboard shortcut: Shift+F toggles Clean View
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target?.isContentEditable) return;
      if (e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setCleanView((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleWallpaperResolved = useCallback((wp) => {
    setActiveWallpaper(wp);
  }, []);

  if (!state || !stats) return null;

  const firstName = user?.name?.split(' ')[0] || 'Scholar';
  const wpSettings = {
    enabled: true,
    category: 'mixed',
    provider: 'unsplash',
    dim: 0.44,
    blur: 0,
    mode: 'daily',
    skipOffset: 0,
    favourites: [],
    ...(state.settings.wallpaper || {}),
    timezone: state.settings.timezone,
  };
  const customQuotes = state.settings.customQuotes || [];
  const favQuotes = state.settings.favouriteQuotes || [];
  const todayQuote = getDailyQuote({
    dateKey: stats.todayKey,
    timeZone: state.settings.timezone,
    customQuotes,
    offset: quoteOffset,
  });
  const isWpFav = Boolean(
    activeWallpaper && wpSettings.favourites.some((f) => f.id === activeWallpaper.id)
  );
  const isQuoteFav = Boolean(
    todayQuote && favQuotes.some((q) => q.id === todayQuote.id || q.text === todayQuote.text)
  );

  const handleSkipWallpaper = () => {
    updateSettings({
      wallpaper: {
        ...wpSettings,
        mode: 'daily',
        skipOffset: (wpSettings.skipOffset || 0) + 1,
      },
    });
  };

  const handleToggleFavWallpaper = (wp) => {
    if (!wp) return;
    const exists = wpSettings.favourites.some((f) => f.id === wp.id);
    const nextFavs = exists
      ? wpSettings.favourites.filter((f) => f.id !== wp.id)
      : [{ id: wp.id, title: wp.title, url: wp.url, gradient: wp.gradient, avgColor: wp.avgColor, photographer: wp.photographer, photographerUrl: wp.photographerUrl, photoUrl: wp.photoUrl, provider: wp.provider }, ...wpSettings.favourites];
    updateSettings({ wallpaper: { ...wpSettings, favourites: nextFavs } });
    showToast({ type: 'success', message: exists ? 'Removed wallpaper from favourites' : 'Saved wallpaper to favourites!' });
  };

  const handleToggleFavQuote = (q) => {
    if (!q) return;
    const exists = favQuotes.some((f) => f.id === q.id || f.text === q.text);
    const nextFavs = exists
      ? favQuotes.filter((f) => f.id !== q.id && f.text !== q.text)
      : [q, ...favQuotes];
    updateSettings({ favouriteQuotes: nextFavs });
    showToast({ type: 'success', message: exists ? 'Removed quote from favourites' : 'Saved quote to favourites!' });
  };

  const lastTopic =
    state.topics.find((t) => t.id === state.lastWatchedTopicId) ||
    state.topics.find((t) => t.status === 'in_progress') ||
    state.topics[0];
  const lastCourse = lastTopic
    ? state.courses.find((c) => c.id === lastTopic.courseId)
    : null;

  const dailyGoalPct = Math.min(
    100,
    Math.round((stats.todayMinutes / Math.max(1, state.settings.dailyGoalMinutes)) * 100)
  );
  const topicsPct =
    state.topics.length > 0
      ? Math.round((stats.topicsCompleted / state.topics.length) * 100)
      : 0;
  const weekGoalPct = Math.min(100, Math.round((stats.currentStreak / 7) * 100));

  const maxWeekMins = Math.max(
    state.settings.dailyGoalMinutes,
    ...stats.last7Days.map((d) => d.minutes),
    30
  );

  const upcomingReminders = state.reminders
    .filter((r) => !r.done)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    .slice(0, 4);

  const handlePomodoroComplete = (mins) => {
    logStudySession({
      minutes: mins,
      topicId: lastTopic?.id || null,
      kind: 'focus',
    });
    showToast({
      type: 'success',
      message: `Focus complete! +${mins} study minutes logged.`,
    });
  };

  return (
    <div className="relative space-y-8">
      <DailyWallpaper
        settings={wpSettings}
        onWallpaperResolved={handleWallpaperResolved}
        showControls={false}
      />

      <AmbientSnowfall
        enabled={state.settings.snowfall !== false}
        overWallpaper={wpSettings.enabled}
      />

      <div className="relative z-10 space-y-8">
        {/* ── Momentum Hero Clock + Greeting + Panda ─────────────────────── */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <GreetingClock
            firstName={firstName}
            timeZone={state.settings.timezone}
            focusText={state.dailyIntentions?.[stats.todayKey] || ''}
            onSaveFocus={(val) => {
              if (!val) return;
              setDailyIntention(stats.todayKey, val);
              showToast({ type: 'success', message: 'Focus saved for today!' });
            }}
            cleanView={cleanView}
            onToggleCleanView={() => setCleanView((prev) => !prev)}
            overWallpaper={wpSettings.enabled}
          />

          {!cleanView && (
            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
              {stats.dueCardsCount > 0 && (
                <button
                  type="button"
                  onClick={() => navigate('/mystudy/flashcards')}
                  className="ms-glass inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-semibold cursor-pointer"
                  style={{ color: wpSettings.enabled ? '#7ec0ff' : 'var(--blue)' }}
                >
                  <Brain size={14} />
                  {stats.dueCardsCount} flashcards due today
                </button>
              )}
              {stats.freezeAppliedRecently && (
                <span
                  className="ms-glass inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-semibold"
                  style={{ color: wpSettings.enabled ? '#7ee6f5' : 'var(--teal)' }}
                >
                  <Snowflake size={14} />
                  Freeze used
                </span>
              )}
            </div>
          )}
        </motion.section>

        {!cleanView && (
          <>

      {/* ── Daily Intention & Quick Reflection ───────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5 space-y-2.5">
          <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--blue)' }}>
            Daily Intention
          </p>
          {state.dailyIntentions?.[stats.todayKey] ? (
            <p className="text-[15px] font-medium">
              Today I will: {state.dailyIntentions[stats.todayKey]}
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!intentionDraft.trim()) return;
                setDailyIntention(stats.todayKey, intentionDraft.trim());
                setIntentionDraft('');
                showToast({ type: 'success', message: 'Intention set for today!' });
              }}
              className="flex gap-2"
            >
              <input
                value={intentionDraft}
                onChange={(e) => setIntentionDraft(e.target.value)}
                placeholder="Today I will…"
                className="ms-input text-[14px]"
              />
              <Button type="submit" size="sm">Set</Button>
            </form>
          )}
        </Card>

        <Card className="p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--purple)' }}>
              End-of-Day Reflection
            </p>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  aria-label={`Energy ${m} of 5`}
                  className="w-6 h-6 rounded-full text-[11px] font-semibold cursor-pointer"
                  style={{
                    background: mood === m ? 'var(--purple)' : 'var(--fill)',
                    color: mood === m ? '#fff' : 'var(--text-secondary)',
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!reflectionDraft.trim()) return;
              setDailyReflection(stats.todayKey, { text: reflectionDraft.trim(), mood });
              setReflectionDraft('');
              showToast({ type: 'success', message: 'Reflection saved!' });
            }}
            className="flex gap-2"
          >
            <input
              value={reflectionDraft}
              onChange={(e) => setReflectionDraft(e.target.value)}
              placeholder={state.dailyReflections?.[stats.todayKey]?.text || 'What went well today?'}
              className="ms-input text-[14px]"
            />
            <Button type="submit" size="sm" variant="secondary">Save</Button>
          </form>
        </Card>
      </div>

      {/* ── Top Row: Continue Watching + Activity Rings + Streak ─────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Continue where you left off */}
        <Card className="lg:col-span-7 p-6 flex flex-col justify-between gap-5" interactive onClick={() => lastTopic && navigate(`/mystudy/course/${lastTopic.courseId}/lesson/${lastTopic.id}`)}>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <span
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold px-2.5 py-1 rounded-full mb-3"
                style={{ background: 'var(--fill)', color: 'var(--blue)' }}
              >
                <Play size={12} fill="currentColor" />
                Continue where you left off
              </span>
              <h2 className="text-[22px] sm:text-[26px] font-semibold leading-snug">
                {lastTopic ? lastTopic.name : 'Add your first lesson'}
              </h2>
              <p className="text-[14px] mt-1" style={{ color: 'var(--text-secondary)' }}>
                {lastCourse ? `${lastCourse.emoji} ${lastCourse.title}` : 'Create a course to begin'}
                {lastTopic?.lastTimestamp > 0 && ` · Resume at ${formatDuration(lastTopic.lastTimestamp)}`}
              </p>
            </div>

            {lastTopic?.videoId && (
              <img
                src={getYouTubeThumbnail(lastTopic.videoId)}
                alt={lastTopic.name}
                className="w-28 sm:w-36 aspect-video rounded-[14px] object-cover shrink-0 hidden sm:block"
                style={{ boxShadow: 'var(--shadow-sm)' }}
              />
            )}
          </div>

          <div className="flex items-center justify-between gap-4 pt-3" style={{ borderTop: '1px solid var(--separator)' }}>
            <div className="flex items-center gap-2 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              <Clock size={14} />
              <span className="ms-tabular">
                {stats.todayMinutes} / {state.settings.dailyGoalMinutes} min today
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[14px] font-semibold" style={{ color: 'var(--blue)' }}>
              Open Lesson <ArrowRight size={15} />
            </span>
          </div>
        </Card>

        {/* Activity Rings + Streak Card */}
        <Card className="lg:col-span-5 p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center gap-5">
            <ActivityRings
              size={128}
              strokeWidth={11}
              rings={[
                { value: dailyGoalPct, color: 'var(--blue)', label: 'Daily goal' },
                { value: topicsPct, color: 'var(--green)', label: 'Topics done' },
                { value: weekGoalPct, color: 'var(--orange)', label: '7-day streak' },
              ]}
            />
            <div className="space-y-2.5 min-w-0 text-[13px]">
              <div>
                <p className="font-semibold ms-tabular" style={{ color: 'var(--blue)' }}>
                  {dailyGoalPct}% Daily Goal
                </p>
                <p style={{ color: 'var(--text-secondary)' }}>
                  {stats.todayMinutes}/{state.settings.dailyGoalMinutes} min
                </p>
              </div>
              <div>
                <p className="font-semibold ms-tabular" style={{ color: 'var(--green)' }}>
                  {stats.topicsCompleted}/{state.topics.length} Lessons
                </p>
                <p style={{ color: 'var(--text-secondary)' }}>Completed</p>
              </div>
              <div>
                <p className="font-semibold ms-tabular" style={{ color: 'var(--orange)' }}>
                  {stats.totalHours} hrs
                </p>
                <p style={{ color: 'var(--text-secondary)' }}>Total studied</p>
              </div>
            </div>
          </div>

          <div className="pt-4" style={{ borderTop: '1px solid var(--separator)' }}>
            <StreakFlame streak={stats.currentStreak} studiedToday={stats.studiedToday} />
          </div>
        </Card>
      </div>

      {/* ── Middle Row: Weekly Chart + Pomodoro Timer ─────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Weekly Minutes Bar Chart */}
        <Card className="lg:col-span-8 p-6">
          <div className="flex items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-[20px] font-semibold">This Week</h2>
              <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                Daily study minutes vs your {state.settings.dailyGoalMinutes}-min goal
              </p>
            </div>
            <span className="text-[13px] font-semibold ms-tabular" style={{ color: 'var(--green)' }}>
              Best streak: {stats.longestStreak}d
            </span>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-[168px]">
            {stats.last7Days.map((day, idx) => {
              const heightPct = Math.max(6, Math.round((day.minutes / maxWeekMins) * 100));
              const isToday = day.date === stats.todayKey;
              return (
                <div key={day.date} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-medium ms-tabular" style={{ color: 'var(--text-tertiary)' }}>
                    {day.minutes > 0 ? `${day.minutes}m` : ''}
                  </span>
                  <div className="w-full flex-1 flex items-end justify-center">
                    <motion.div
                      initial={{ scaleY: 0, opacity: 0.6 }}
                      animate={
                        day.minutes > 0
                          ? { scaleY: 1, opacity: [0.85, 1, 0.85] }
                          : { scaleY: 1, opacity: 1 }
                      }
                      whileHover={{ scaleX: 1.15, filter: 'brightness(1.15)' }}
                      transition={{
                        scaleY: { duration: 0.75, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] },
                        opacity: {
                          repeat: day.minutes > 0 ? Infinity : 0,
                          duration: 2.6 + idx * 0.25,
                          ease: 'easeInOut',
                        },
                      }}
                      style={{
                        height: `${heightPct}%`,
                        transformOrigin: 'bottom',
                        background: isToday
                          ? 'linear-gradient(180deg, var(--blue), var(--indigo))'
                          : day.minutes >= state.settings.streakThresholdMinutes
                            ? 'linear-gradient(180deg, var(--green), color-mix(in srgb, var(--green) 70%, #065f46))'
                            : 'var(--fill-strong)',
                        boxShadow:
                          day.minutes > 0
                            ? isToday
                              ? '0 0 14px color-mix(in srgb, var(--blue) 45%, transparent)'
                              : '0 0 12px color-mix(in srgb, var(--green) 35%, transparent)'
                            : 'none',
                      }}
                      className="w-full max-w-[34px] rounded-full cursor-pointer"
                    />
                  </div>
                  <span
                    className="text-[12px] font-medium"
                    style={{ color: isToday ? 'var(--blue)' : 'var(--text-secondary)' }}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Pomodoro Focus Timer */}
        <Card className="lg:col-span-4 p-6 flex flex-col justify-between">
          <div className="mb-3">
            <h2 className="text-[20px] font-semibold">Focus Timer</h2>
            <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              25/5 Pomodoro logs automatically
            </p>
          </div>
          <PomodoroTimer onCompleteSession={handlePomodoroComplete} />
        </Card>
      </div>

      {/* ── Yearly Activity Heatmap ───────────────────────────────────────── */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[20px] font-semibold">Study Activity</h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/mystudy/calendar')}>
            Open Calendar <ArrowRight size={14} />
          </Button>
        </div>
        <Heatmap
          minutesByDay={stats.minutesByDay}
          weeks={28}
          timeZone={state.settings.timezone}
          onSelectDay={(date) => navigate(`/mystudy/calendar?day=${date}`)}
        />
      </Card>

      {/* ── Bottom Row: Course Progress + Upcoming Reminders ─────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-semibold">Your Courses</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/mystudy/courses')}>
              See All <ArrowRight size={14} />
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {state.courses.slice(0, 4).map((course, idx) => {
              const cTopics = state.topics.filter((t) => t.courseId === course.id);
              const done = cTopics.filter((t) => t.status === 'done').length;
              const pct = cTopics.length ? Math.round((done / cTopics.length) * 100) : 0;

              return (
                <motion.div
                  key={course.id}
                  variants={listItemVariants}
                  initial="hidden"
                  animate="visible"
                  custom={idx}
                >
                  <Card
                    interactive
                    tintColor={course.color}
                    onClick={() => navigate(`/mystudy/course/${course.id}`)}
                    className="p-5 flex items-center gap-4"
                  >
                    <div
                      className="ms-squircle w-12 h-12 text-[22px]"
                      style={{ background: `color-mix(in srgb, ${course.color} 18%, transparent)` }}
                    >
                      <TelegramEmoji char={course.emoji} size={30} animated label={course.title} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-[16px] font-semibold truncate">{course.title}</h3>
                      <p className="text-[13px] ms-tabular" style={{ color: 'var(--text-secondary)' }}>
                        {done} of {cTopics.length} lessons
                      </p>
                    </div>
                    <ProgressRing progress={pct} size={46} strokeWidth={4.5} color={course.color}>
                      <span className="text-[11px] font-semibold">{pct}%</span>
                    </ProgressRing>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Reminders */}
        <Card className="lg:col-span-4 p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[20px] font-semibold flex items-center gap-2">
              <Bell size={18} style={{ color: 'var(--orange)' }} />
              Reminders
            </h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/mystudy/reminders')}>
              Manage
            </Button>
          </div>

          {upcomingReminders.length === 0 ? (
            <p className="text-[14px] py-6 text-center" style={{ color: 'var(--text-secondary)' }}>
              All caught up. Add a daily study nudge in Reminders.
            </p>
          ) : (
            <ul className="space-y-2.5 flex-1">
              {upcomingReminders.map((rem) => (
                <li
                  key={rem.id}
                  className="flex items-start gap-3 p-3 rounded-[14px]"
                  style={{ background: 'var(--fill)' }}
                >
                  <button
                    type="button"
                    aria-label={`Mark reminder "${rem.title}" done`}
                    onClick={() => updateReminder(rem.id, { done: true })}
                    className="mt-0.5 cursor-pointer"
                    style={{ color: 'var(--text-tertiary)' }}
                  >
                    <CheckCircle2 size={18} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-medium leading-snug">{rem.title}</p>
                    <p className="text-[12px] ms-tabular mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {formatShortDate(rem.date)} · {rem.time}
                      {rem.repeat !== 'none' ? ` · ${rem.repeat}` : ''}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
          </>
        )}

        {/* ── Daily Motivation Quote ──────────────────────────────────────── */}
        <DailyQuote
          quote={todayQuote}
          wallpaper={activeWallpaper}
          isFavourite={isQuoteFav}
          onToggleFavourite={handleToggleFavQuote}
          onShowAnother={() => setQuoteOffset((o) => o + 1)}
          overWallpaper={wpSettings.enabled}
        />

        {/* ── Wallpaper Attribution (strictly at dashboard bottom) ────────── */}
        {wpSettings.enabled && activeWallpaper && (
          <div className="flex flex-wrap items-center justify-center gap-2 pb-4 text-[12px]">
            <span
              className="ms-glass inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full"
              style={{ color: 'rgba(255,255,255,0.88)' }}
            >
              {activeWallpaper.provider === 'unsplash' && activeWallpaper.photographer ? (
                <>
                  <span>Photo by</span>
                  <a
                    href={activeWallpaper.photographerUrl || activeWallpaper.photoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 font-medium hover:text-white"
                  >
                    {activeWallpaper.photographer}
                  </a>
                  <span>on</span>
                  <a
                    href={activeWallpaper.photoUrl || 'https://unsplash.com'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 font-medium hover:text-white"
                  >
                    Unsplash
                  </a>
                </>
              ) : activeWallpaper.provider === 'pexels' && activeWallpaper.photographer ? (
                <>
                  <span>Photo by</span>
                  <a
                    href={activeWallpaper.photographerUrl || activeWallpaper.photoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 font-medium hover:text-white"
                  >
                    {activeWallpaper.photographer}
                  </a>
                  <span>on Pexels</span>
                </>
              ) : (
                <span>{activeWallpaper.title || 'Ambient Horizon'}</span>
              )}
            </span>
            <button
              type="button"
              onClick={handleSkipWallpaper}
              title="Skip today's wallpaper"
              aria-label="Skip today's wallpaper"
              className="ms-glass px-2.5 py-1.5 rounded-full cursor-pointer hover:scale-105 transition-transform"
              style={{ color: 'rgba(255,255,255,0.88)' }}
            >
              ↻ Skip
            </button>
            <button
              type="button"
              onClick={() => handleToggleFavWallpaper(activeWallpaper)}
              title={isWpFav ? 'Remove from favourite wallpapers' : 'Favourite this wallpaper'}
              aria-label={isWpFav ? 'Remove from favourite wallpapers' : 'Favourite this wallpaper'}
              className="ms-glass px-2.5 py-1.5 rounded-full cursor-pointer hover:scale-105 transition-transform"
              style={{ color: isWpFav ? '#ff375f' : 'rgba(255,255,255,0.88)' }}
            >
              {isWpFav ? '♥ Saved' : '♡ Save'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default TodayDashboard;
