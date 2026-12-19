import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Download,
  Globe,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { formatShortDate } from '../data/dateUtils';
import { exportCalendarToIcs } from '../data/exports';
import { listItemVariants, spring } from '../config/motion';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import SegmentedControl from '../components/ui/SegmentedControl';
import Sheet from '../components/ui/Sheet';
import Toggle from '../components/ui/Toggle';
import { ProgressRing } from '../components/ui/ProgressRing';
import { TelegramEmoji } from '../components/ui/TelegramEmoji';
import { useToast } from '../components/ui/Toast';

const RARITY_STYLES = {
  Common: { color: 'var(--text-secondary)', bg: 'var(--fill)' },
  Rare: { color: 'var(--blue)', bg: 'rgba(0, 113, 227, 0.14)' },
  Epic: { color: 'var(--purple)', bg: 'rgba(175, 82, 222, 0.15)' },
  Legendary: { color: 'var(--orange)', bg: 'rgba(255, 149, 0, 0.16)' },
};

const CATEGORIES = ['All', 'Streaks', 'Consistency', 'Mastery', 'Library'];

export function MotivationPage() {
  const {
    state,
    stats,
    addCountdown,
    updateCountdown,
    deleteCountdown,
    restoreCountdown,
    updatePublicShowcase,
  } = useMyStudy();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedBadgeId, setSelectedBadgeId] = useState(null);

  // Countdown Sheet state (supports both create & edit)
  const [cdSheetOpen, setCdSheetOpen] = useState(false);
  const [editingCdId, setEditingCdId] = useState(null);
  const [cdTitle, setCdTitle] = useState('');
  const [cdDate, setCdDate] = useState('');
  const [cdCourseId, setCdCourseId] = useState('');
  const [cdNote, setCdNote] = useState('');

  const badges = useMemo(() => stats?.badges || [], [stats?.badges]);
  const levelInfo = stats?.levelInfo || {
    totalXp: 0,
    level: 1,
    xpInLevel: 0,
    xpForNext: 250,
    pctToNext: 0,
    badgeXp: 0,
  };

  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const overallPct = badges.length ? Math.round((unlockedCount / badges.length) * 100) : 0;

  const filteredBadges = useMemo(() => {
    return badges.filter((b) => {
      if (statusFilter === 'unlocked' && !b.unlocked) return false;
      if (statusFilter === 'locked' && b.unlocked) return false;
      if (categoryFilter !== 'All' && b.category !== categoryFilter) return false;
      return true;
    });
  }, [badges, statusFilter, categoryFilter]);

  const selectedBadge = badges.find((b) => b.id === selectedBadgeId) || null;

  const sortedCountdowns = useMemo(() => {
    return [...(state?.countdowns || [])].sort((a, b) =>
      (a.date || '').localeCompare(b.date || '')
    );
  }, [state?.countdowns]);

  if (!state || !stats) return null;

  const openCreateCountdown = () => {
    setEditingCdId(null);
    setCdTitle('');
    setCdDate(stats.todayKey);
    setCdCourseId('');
    setCdNote('');
    setCdSheetOpen(true);
  };

  const openEditCountdown = (cd) => {
    setEditingCdId(cd.id);
    setCdTitle(cd.title || '');
    setCdDate(cd.date || '');
    setCdCourseId(cd.courseId || '');
    setCdNote(cd.note || '');
    setCdSheetOpen(true);
  };

  const handleSaveCountdown = (e) => {
    e.preventDefault();
    if (!cdTitle.trim() || !cdDate) return;
    if (editingCdId) {
      updateCountdown(editingCdId, {
        title: cdTitle.trim(),
        date: cdDate,
        courseId: cdCourseId,
        note: cdNote.trim(),
      });
      showToast({ type: 'success', message: 'Countdown updated' });
    } else {
      addCountdown({
        title: cdTitle.trim(),
        date: cdDate,
        courseId: cdCourseId,
        note: cdNote.trim(),
      });
      showToast({ type: 'success', message: 'Countdown created!' });
    }
    setCdSheetOpen(false);
  };

  const handleDeleteCountdown = (cd) => {
    const snap = deleteCountdown(cd.id);
    showToast({
      type: 'info',
      message: `Removed "${cd.title}"`,
      actionLabel: 'Undo',
      onAction: () => restoreCountdown(snap),
      duration: 5000,
    });
  };

  const getDaysRemaining = (targetDate) => {
    if (!targetDate) return 0;
    const [ty, tm, td] = targetDate.split('-').map(Number);
    const [cy, cm, cd] = stats.todayKey.split('-').map(Number);
    const diffMs = Date.UTC(ty, tm - 1, td) - Date.UTC(cy, cm - 1, cd);
    return Math.round(diffMs / 86400000);
  };

  const handleExportIcs = () => {
    if (!sortedCountdowns.length) {
      showToast({ type: 'info', message: 'Add a countdown first to export.' });
      return;
    }
    exportCalendarToIcs({ countdowns: sortedCountdowns });
    showToast({ type: 'success', message: 'Exported countdowns (.ics)!' });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight leading-tight">
            Badges &amp; Countdowns
          </h1>
          <p className="text-[15px] mt-1" style={{ color: 'var(--text-secondary)' }}>
            Live XP, earned milestones, and smart daily pacing toward upcoming exams and interviews.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/mystudy/public')}
        >
          <Globe size={15} />
          <span>Public Showcase</span>
        </Button>
      </div>

      {/* Hero Level + XP + Unlock Summary Card */}
      <Card
        tintColor="var(--blue)"
        className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div className="flex items-center gap-5">
          <ProgressRing
            progress={levelInfo.pctToNext}
            size={84}
            strokeWidth={7}
            color="var(--blue)"
          >
            <div className="text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wider leading-none" style={{ color: 'var(--text-tertiary)' }}>
                LVL
              </p>
              <p className="text-[24px] font-bold ms-tabular leading-tight">
                {levelInfo.level}
              </p>
            </div>
          </ProgressRing>

          <div className="space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold px-2.5 py-0.5 rounded-full" style={{ background: 'rgba(0,113,227,0.14)', color: 'var(--blue)' }}>
              <Sparkles size={12} />
              <span className="ms-tabular">{levelInfo.totalXp} Total XP</span>
            </div>
            <h2 className="text-[22px] sm:text-[26px] font-semibold leading-tight">
              {unlockedCount} of {badges.length} Milestones Unlocked
            </h2>
            <p className="text-[13px] ms-tabular" style={{ color: 'var(--text-secondary)' }}>
              {levelInfo.xpForNext - levelInfo.xpInLevel} XP to Level {levelInfo.level + 1} · Overall badge progress {overallPct}%
            </p>
          </div>
        </div>

        {/* Quick stats + showcase toggle */}
        <div className="flex flex-wrap items-center gap-4 pt-4 lg:pt-0 lg:pl-6" style={{ borderTop: '1px solid var(--separator)' }}>
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-[16px]" style={{ background: 'var(--bg-elevated)', boxShadow: 'var(--shadow-sm)' }}>
            <div>
              <p className="text-[13px] font-semibold">Show badges publicly</p>
              <p className="text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
                On /mystudy/public
              </p>
            </div>
            <Toggle
              checked={Boolean(state.publicShowcase?.showBadges)}
              onChange={(showBadges) => {
                updatePublicShowcase({ showBadges });
                showToast({
                  type: 'info',
                  message: showBadges
                    ? 'Unlocked badges enabled on public showcase'
                    : 'Badges hidden from public showcase',
                });
              }}
              ariaLabel="Show unlocked badges on public showcase"
            />
          </div>
        </div>
      </Card>

      {/* Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SegmentedControl
          layoutId="ms-badges-status"
          size="sm"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: `All (${badges.length})` },
            { value: 'unlocked', label: `Unlocked (${unlockedCount})` },
            { value: 'locked', label: `In Progress (${badges.length - unlockedCount})` },
          ]}
          ariaLabel="Filter badges by status"
        />

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className="px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer transition-colors"
                style={{
                  background: active ? 'var(--text)' : 'var(--fill)',
                  color: active ? 'var(--bg-elevated)' : 'var(--text-secondary)',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Badges Grid */}
      {filteredBadges.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-[16px] font-medium mb-1">No badges match this filter.</p>
          <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
            Try switching to &ldquo;All&rdquo; to inspect every milestone and your live progress.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBadges.map((badge, idx) => {
            const rarity = RARITY_STYLES[badge.rarity] || RARITY_STYLES.Common;
            return (
              <motion.div
                key={badge.id}
                variants={listItemVariants}
                initial="hidden"
                animate="visible"
                custom={idx}
              >
                <Card
                  interactive
                  onClick={() => setSelectedBadgeId(badge.id)}
                  tintColor={badge.unlocked ? 'var(--orange)' : undefined}
                  className="p-5 h-full flex flex-col justify-between gap-4"
                  style={{ opacity: badge.unlocked ? 1 : 0.88 }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <motion.div
                      whileHover={{ scale: 1.08 }}
                      transition={spring.bouncy}
                      className="ms-squircle w-13 h-13 text-[26px]"
                      style={{
                        background: badge.unlocked ? 'rgba(255, 149, 0, 0.18)' : 'var(--fill)',
                        filter: badge.unlocked ? 'none' : 'grayscale(0.65)',
                      }}
                    >
                      <TelegramEmoji char={badge.emoji} size={32} animated={badge.unlocked} label={badge.title} />
                    </motion.div>

                    <div className="flex flex-col items-end gap-1">
                      <span
                        className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                        style={{ background: rarity.bg, color: rarity.color }}
                      >
                        {badge.rarity}
                      </span>
                      <span className="text-[11px] font-semibold ms-tabular" style={{ color: 'var(--text-tertiary)' }}>
                        +{badge.xp} XP
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-[16px] font-semibold truncate">{badge.title}</h3>
                      {badge.unlocked && (
                        <CheckCircle2 size={15} style={{ color: 'var(--green)', flexShrink: 0 }} />
                      )}
                    </div>
                    <p className="text-[13px] mt-0.5 leading-snug" style={{ color: 'var(--text-secondary)' }}>
                      {badge.desc}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px] ms-tabular">
                      <span style={{ color: badge.unlocked ? 'var(--green)' : 'var(--text-secondary)' }} className="font-medium">
                        {badge.unlocked ? 'Unlocked' : `${badge.currentClamped} / ${badge.target} ${badge.unit}`}
                      </span>
                      <span className="font-semibold" style={{ color: 'var(--text-tertiary)' }}>
                        {badge.pct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: 'var(--fill)' }}>
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: badge.pct / 100 }}
                        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                          transformOrigin: 'left',
                          background: badge.unlocked ? 'var(--green)' : 'var(--blue)',
                        }}
                        className="h-full w-full rounded-full"
                      />
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Exam & Interview Countdowns */}
      <section className="space-y-4 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[24px] font-bold tracking-tight">Exam &amp; Interview Countdowns</h2>
            <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
              Auto-calculates daily lesson pace from remaining topics in your linked course.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleExportIcs}>
              <Download size={14} /> Export .ics
            </Button>
            <Button size="sm" onClick={openCreateCountdown}>
              <Plus size={16} /> New Countdown
            </Button>
          </div>
        </div>

        {sortedCountdowns.length === 0 ? (
          <Card className="p-10 text-center space-y-3">
            <CalendarClock size={30} className="mx-auto" style={{ color: 'var(--text-tertiary)' }} />
            <p className="text-[16px] font-medium">No countdowns yet.</p>
            <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
              Add an exam, certification, or interview date to track days left and daily study pace.
            </p>
            <Button size="sm" onClick={openCreateCountdown}>
              <Plus size={15} /> Add Countdown
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sortedCountdowns.map((cd) => {
              const daysLeft = getDaysRemaining(cd.date);
              const linkedCourse = state.courses.find((c) => c.id === cd.courseId);
              const scopedTopics = cd.courseId
                ? state.topics.filter((t) => t.courseId === cd.courseId)
                : state.topics;
              const doneCount = scopedTopics.filter((t) => t.status === 'done').length;
              const remaining = Math.max(0, scopedTopics.length - doneCount);
              const coursePct = scopedTopics.length
                ? Math.round((doneCount / scopedTopics.length) * 100)
                : 0;
              const pace = daysLeft > 0 ? (remaining / daysLeft).toFixed(1) : remaining;

              const urgency =
                daysLeft < 0
                  ? { label: 'Past Due', color: 'var(--red)', bg: 'rgba(255,59,48,0.14)' }
                  : daysLeft === 0
                    ? { label: 'Today!', color: 'var(--orange)', bg: 'rgba(255,149,0,0.16)' }
                    : daysLeft <= 7
                      ? { label: 'Soon', color: 'var(--orange)', bg: 'rgba(255,149,0,0.14)' }
                      : { label: 'On Track', color: 'var(--green)', bg: 'rgba(52,199,89,0.14)' };

              return (
                <Card
                  key={cd.id}
                  tintColor={linkedCourse?.color}
                  className="p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span
                        className="inline-flex text-[11px] font-semibold px-2 py-0.5 rounded-full mb-2"
                        style={{ background: urgency.bg, color: urgency.color }}
                      >
                        {urgency.label}
                      </span>
                      <h3 className="text-[18px] font-semibold leading-snug">{cd.title}</h3>
                      <p className="text-[13px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                        {formatShortDate(cd.date)}
                        {linkedCourse ? ` · ${linkedCourse.emoji} ${linkedCourse.title}` : ' · All Courses'}
                      </p>
                      {cd.note && (
                        <p className="text-[12px] mt-1.5" style={{ color: 'var(--text-tertiary)' }}>
                          {cd.note}
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <p
                        className="text-[32px] font-bold ms-tabular leading-none"
                        style={{ color: daysLeft < 0 ? 'var(--red)' : 'var(--blue)' }}
                      >
                        {Math.abs(daysLeft)}
                      </p>
                      <p className="text-[11px] mt-1" style={{ color: 'var(--text-tertiary)' }}>
                        {daysLeft < 0 ? 'days ago' : daysLeft === 1 ? 'day left' : 'days left'}
                      </p>
                    </div>
                  </div>

                  {/* Course Progress & Daily Pace */}
                  <div className="space-y-2 pt-3" style={{ borderTop: '1px solid var(--separator)' }}>
                    <div className="flex items-center justify-between text-[12px] ms-tabular">
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {remaining} lessons left · Pace:{' '}
                        <strong style={{ color: 'var(--text)' }}>{pace}/day</strong>
                      </span>
                      <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
                        {coursePct}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--fill)' }}>
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: coursePct / 100 }}
                        transition={{ duration: 0.6 }}
                        style={{
                          transformOrigin: 'left',
                          background: linkedCourse?.color || 'var(--blue)',
                        }}
                        className="h-full w-full rounded-full"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            linkedCourse
                              ? `/mystudy/course/${linkedCourse.id}`
                              : '/mystudy/courses'
                          )
                        }
                        className="inline-flex items-center gap-1 text-[12px] font-semibold cursor-pointer"
                        style={{ color: 'var(--blue)' }}
                      >
                        Open Lessons <ArrowRight size={13} />
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Edit ${cd.title}`}
                          onClick={() => openEditCountdown(cd)}
                          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--fill)] cursor-pointer"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${cd.title}`}
                          onClick={() => handleDeleteCountdown(cd)}
                          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--fill)] cursor-pointer"
                          style={{ color: 'var(--red)' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Badge Detail Sheet */}
      <Sheet
        isOpen={Boolean(selectedBadge)}
        onClose={() => setSelectedBadgeId(null)}
        title={selectedBadge?.title || ''}
        subtitle={selectedBadge ? `${selectedBadge.category} · ${selectedBadge.rarity} · +${selectedBadge.xp} XP` : ''}
      >
        {selectedBadge && (
          <div className="space-y-5 text-center py-2">
            <motion.div
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              transition={spring.bouncy}
              className="ms-squircle w-20 h-20 mx-auto text-[40px]"
              style={{
                background: selectedBadge.unlocked
                  ? 'rgba(255, 149, 0, 0.2)'
                  : 'var(--fill)',
              }}
            >
              <TelegramEmoji char={selectedBadge.emoji} size={48} animated={selectedBadge.unlocked} label={selectedBadge.title} />
            </motion.div>

            <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
              {selectedBadge.desc}
            </p>

            <div className="flex justify-center">
              <ProgressRing
                progress={selectedBadge.pct}
                size={96}
                strokeWidth={8}
                color={selectedBadge.unlocked ? 'var(--green)' : 'var(--blue)'}
              >
                <span className="text-[16px] font-bold">{selectedBadge.pct}%</span>
              </ProgressRing>
            </div>

            <p className="text-[14px] font-medium ms-tabular">
              {selectedBadge.unlocked
                ? selectedBadge.unlockedAt
                  ? `Unlocked on ${formatShortDate(selectedBadge.unlockedAt.slice(0, 10))}`
                  : 'Unlocked!'
                : `Progress: ${selectedBadge.currentClamped} / ${selectedBadge.target} ${selectedBadge.unit}`}
            </p>

            <div className="flex justify-center gap-2 pt-2">
              <Button variant="secondary" onClick={() => setSelectedBadgeId(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  const targetPath = selectedBadge.ctaPath;
                  setSelectedBadgeId(null);
                  navigate(targetPath);
                }}
              >
                <span>{selectedBadge.ctaLabel}</span>
                <ArrowRight size={15} />
              </Button>
            </div>
          </div>
        )}
      </Sheet>

      {/* Create / Edit Countdown Sheet */}
      <Sheet
        isOpen={cdSheetOpen}
        onClose={() => setCdSheetOpen(false)}
        title={editingCdId ? 'Edit Countdown' : 'New Countdown'}
        subtitle="Track an exam, certification, or interview target date."
      >
        <form onSubmit={handleSaveCountdown} className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Title
            </label>
            <input
              required
              autoFocus
              value={cdTitle}
              onChange={(e) => setCdTitle(e.target.value)}
              placeholder="e.g. AWS Solutions Architect Exam"
              className="ms-input"
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Target Date
            </label>
            <input
              required
              type="date"
              value={cdDate}
              onChange={(e) => setCdDate(e.target.value)}
              className="ms-input"
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Linked Course (optional)
            </label>
            <select
              value={cdCourseId}
              onChange={(e) => setCdCourseId(e.target.value)}
              className="ms-input"
            >
              <option value="">All Courses</option>
              {state.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Prep Note (optional)
            </label>
            <textarea
              rows={2}
              value={cdNote}
              onChange={(e) => setCdNote(e.target.value)}
              placeholder="Focus areas, syllabus notes, or key topics…"
              className="ms-input"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCdSheetOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingCdId ? 'Save Changes' : 'Add Countdown'}</Button>
          </div>
        </form>
      </Sheet>
    </div>
  );
}

export default MotivationPage;
