import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Brain,
  Calendar,
  Clock,
  Flag,
  Kanban,
  Pencil,
  Play,
  Plus,
  Search,
  Trash2,
  Wrench,
} from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { COURSE_COLORS, COURSE_EMOJIS } from '../data/defaults';
import { formatDuration, formatShortDate } from '../data/dateUtils';
import { getDueCards } from '../data/srs';
import { listItemVariants } from '../config/motion';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import SegmentedControl from '../components/ui/SegmentedControl';
import Sheet from '../components/ui/Sheet';
import { ProgressRing } from '../components/ui/ProgressRing';
import { TelegramEmoji } from '../components/ui/TelegramEmoji';
import { useToast } from '../components/ui/Toast';

export function CoursesPage() {
  const {
    state,
    stats,
    addCourse,
    updateCourse,
    deleteCourse,
    restoreCourse,
  } = useMyStudy();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');

  // Create / Edit Course Sheet
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [emoji, setEmoji] = useState(COURSE_EMOJIS[0]);
  const [color, setColor] = useState(COURSE_COLORS[0].value);
  const [targetDate, setTargetDate] = useState('');

  const enrichedCourses = useMemo(() => {
    if (!state || !stats) return [];
    return state.courses.map((course) => {
      const topics = state.topics
        .filter((t) => t.courseId === course.id)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      const done = topics.filter((t) => t.status === 'done').length;
      const pct = topics.length ? Math.round((done / topics.length) * 100) : 0;
      const watchedSec = topics.reduce((sum, t) => sum + (Number(t.timeSpentSeconds) || 0), 0);
      const dueCards = getDueCards(
        (state.flashcards || []).filter((c) => c.courseId === course.id)
      ).length;
      const openDoubts = (state.doubts || []).filter(
        (d) => d.courseId === course.id && !d.resolved
      ).length;
      const nextLesson =
        topics.find((t) => t.status === 'in_progress') ||
        topics.find((t) => t.status !== 'done') ||
        null;

      let daysLeft = null;
      if (course.targetDate) {
        const [ty, tm, td] = course.targetDate.split('-').map(Number);
        const [cy, cm, cd] = stats.todayKey.split('-').map(Number);
        daysLeft = Math.round(
          (Date.UTC(ty, tm - 1, td) - Date.UTC(cy, cm - 1, cd)) / 86400000
        );
      }

      const category =
        topics.length > 0 && done === topics.length
          ? 'completed'
          : done > 0 || topics.some((t) => t.status === 'in_progress')
            ? 'active'
            : 'not_started';

      return {
        ...course,
        topicsCount: topics.length,
        doneCount: done,
        pct,
        watchedSec,
        dueCards,
        openDoubts,
        nextLesson,
        daysLeft,
        category,
      };
    });
  }, [state, stats]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = enrichedCourses.filter((c) => {
      if (statusFilter !== 'all' && c.category !== statusFilter) return false;
      if (q && !c.title.toLowerCase().includes(q)) return false;
      return true;
    });

    if (sortBy === 'progress') return [...list].sort((a, b) => b.pct - a.pct);
    if (sortBy === 'name') return [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === 'target') {
      return [...list].sort((a, b) => {
        if (!a.targetDate && !b.targetDate) return 0;
        if (!a.targetDate) return 1;
        if (!b.targetDate) return -1;
        return a.targetDate.localeCompare(b.targetDate);
      });
    }
    return [...list].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }, [enrichedCourses, statusFilter, searchQuery, sortBy]);

  if (!state || !stats) return null;

  const totalLessons = state.topics.length;
  const totalDone = state.topics.filter((t) => t.status === 'done').length;
  const overallPct = totalLessons ? Math.round((totalDone / totalLessons) * 100) : 0;
  const totalWatchedSec = state.topics.reduce(
    (sum, t) => sum + (Number(t.timeSpentSeconds) || 0),
    0
  );

  const openCreateSheet = () => {
    setEditingId(null);
    setTitle('');
    setEmoji(COURSE_EMOJIS[0]);
    setColor(COURSE_COLORS[0].value);
    setTargetDate('');
    setSheetOpen(true);
  };

  const openEditSheet = (course) => {
    setEditingId(course.id);
    setTitle(course.title || '');
    setEmoji(course.emoji || COURSE_EMOJIS[0]);
    setColor(course.color || COURSE_COLORS[0].value);
    setTargetDate(course.targetDate || '');
    setSheetOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editingId) {
      updateCourse(editingId, { title: title.trim(), emoji, color, targetDate });
      showToast({ type: 'success', message: `Updated "${title.trim()}"` });
    } else {
      const created = addCourse({ title, emoji, color, targetDate });
      showToast({ type: 'success', message: `Created "${created.title}"` });
    }
    setSheetOpen(false);
  };

  const handleDelete = (course) => {
    const snapshot = deleteCourse(course.id);
    showToast({
      type: 'info',
      message: `Deleted "${course.title}"`,
      actionLabel: 'Undo',
      onAction: () => restoreCourse(snapshot),
      duration: 5000,
    });
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight leading-tight">Courses</h1>
          <p className="text-[15px] mt-1" style={{ color: 'var(--text-secondary)' }}>
            Organize your YouTube playlists, lectures, notes, and progress by subject.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => navigate('/mystudy/kanban')}>
            <Kanban size={15} /> Board
          </Button>
          <Button variant="secondary" size="sm" onClick={() => navigate('/mystudy/tools')}>
            <Wrench size={15} /> Roadmap
          </Button>
          <Button onClick={openCreateSheet}>
            <Plus size={18} />
            <span>New Course</span>
          </Button>
        </div>
      </div>

      {/* Overall Summary Card */}
      <Card className="p-5 sm:p-6 grid grid-cols-2 lg:grid-cols-4 gap-5 items-center">
        <div className="col-span-2 lg:col-span-2 flex items-center gap-4">
          <ProgressRing progress={overallPct} size={68} strokeWidth={6} color="var(--blue)">
            <span className="text-[13px] font-bold">{overallPct}%</span>
          </ProgressRing>
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
              Overall Progress
            </p>
            <p className="text-[20px] font-bold ms-tabular leading-snug">
              {totalDone} / {totalLessons} lessons done
            </p>
          </div>
        </div>

        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
            Courses
          </p>
          <p className="text-[26px] font-bold ms-tabular">{state.courses.length}</p>
        </div>

        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
            Video Watched
          </p>
          <p className="text-[26px] font-bold ms-tabular" style={{ color: 'var(--green)' }}>
            {totalWatchedSec >= 3600
              ? `${(totalWatchedSec / 3600).toFixed(1)}h`
              : `${Math.round(totalWatchedSec / 60)}m`}
          </p>
        </div>
      </Card>

      {/* Search, Filter & Sort Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-tertiary)' }}
            />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses…"
              className="ms-input pl-10"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort courses"
            className="ms-input max-w-[175px] text-[13px]"
          >
            <option value="recent">Sort: Recent</option>
            <option value="progress">Sort: Progress</option>
            <option value="name">Sort: Name (A–Z)</option>
            <option value="target">Sort: Target Date</option>
          </select>
        </div>

        <SegmentedControl
          layoutId="ms-courses-filter"
          size="sm"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: 'All' },
            { value: 'active', label: 'Active' },
            { value: 'completed', label: 'Completed' },
            { value: 'not_started', label: 'Not Started' },
          ]}
          ariaLabel="Filter courses by status"
        />
      </div>

      {/* Course Cards Grid */}
      {filteredCourses.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-[17px] font-medium mb-2">No courses match this view.</p>
          <p className="text-[14px] mb-5" style={{ color: 'var(--text-secondary)' }}>
            Create a new course or clear your search/filter.
          </p>
          <Button onClick={openCreateSheet}>
            <Plus size={16} /> Create Course
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCourses.map((course, idx) => (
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
                className="p-6 h-full flex flex-col justify-between gap-5 relative group"
              >
                {/* Top row */}
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="ms-squircle w-14 h-14 text-[26px]"
                    style={{
                      background: `color-mix(in srgb, ${course.color} 18%, transparent)`,
                    }}
                  >
                    <TelegramEmoji char={course.emoji} size={36} animated label={course.title} />
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 opacity-75 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        aria-label={`Edit course ${course.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditSheet(course);
                        }}
                        className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:bg-[var(--fill)]"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete course ${course.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(course);
                        }}
                        className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:bg-[var(--fill)]"
                        style={{ color: 'var(--red)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <ProgressRing progress={course.pct} size={50} strokeWidth={5} color={course.color}>
                      <span className="text-[11px] font-bold">{course.pct}%</span>
                    </ProgressRing>
                  </div>
                </div>

                {/* Title & stats */}
                <div className="space-y-2.5">
                  <div>
                    <h2 className="text-[20px] font-semibold leading-snug mb-0.5">
                      {course.title}
                    </h2>
                    <p className="text-[13px] ms-tabular" style={{ color: 'var(--text-secondary)' }}>
                      {course.doneCount} of {course.topicsCount} lessons completed
                    </p>
                  </div>

                  {/* Live metadata pills */}
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-medium">
                    {course.watchedSec > 0 && (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full ms-tabular"
                        style={{ background: 'var(--fill)', color: 'var(--text-secondary)' }}
                      >
                        <Clock size={10} />
                        {formatDuration(course.watchedSec)}
                      </span>
                    )}
                    {course.dueCards > 0 && (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full ms-tabular"
                        style={{ background: 'rgba(0,113,227,0.14)', color: 'var(--blue)' }}
                      >
                        <Brain size={10} />
                        {course.dueCards} due
                      </span>
                    )}
                    {course.openDoubts > 0 && (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full ms-tabular"
                        style={{ background: 'rgba(255,149,0,0.14)', color: 'var(--orange)' }}
                      >
                        <Flag size={10} />
                        {course.openDoubts} doubt{course.openDoubts === 1 ? '' : 's'}
                      </span>
                    )}
                    {course.targetDate && (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full ms-tabular"
                        style={{
                          background:
                            course.daysLeft !== null && course.daysLeft < 0 && course.pct < 100
                              ? 'rgba(255,59,48,0.14)'
                              : 'var(--fill)',
                          color:
                            course.daysLeft !== null && course.daysLeft < 0 && course.pct < 100
                              ? 'var(--red)'
                              : 'var(--text-secondary)',
                        }}
                      >
                        <Calendar size={10} />
                        {course.daysLeft !== null && course.daysLeft >= 0
                          ? `${course.daysLeft}d left`
                          : formatShortDate(course.targetDate)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress Bar + Next Lesson Resume */}
                <div className="space-y-3">
                  <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--fill)' }}>
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: course.pct / 100 }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      style={{ transformOrigin: 'left', background: course.color }}
                      className="h-full w-full rounded-full"
                    />
                  </div>

                  {course.nextLesson && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/mystudy/course/${course.id}/lesson/${course.nextLesson.id}`);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-[12px] text-[12px] font-medium text-left cursor-pointer transition-colors hover:bg-[var(--fill)]"
                      style={{ color: course.color }}
                    >
                      <Play size={12} fill="currentColor" className="shrink-0" />
                      <span className="truncate">Next: {course.nextLesson.name}</span>
                    </button>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create / Edit Course Bottom Sheet */}
      <Sheet
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editingId ? 'Edit Course' : 'New Course'}
        subtitle="Pick a name, emoji, accent color, and optional target date."
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-[13px] font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
              Course Title
            </label>
            <input
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. System Design, Networking, React"
              className="ms-input"
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
              Icon Emoji
            </label>
            <div className="flex flex-wrap gap-2">
              {COURSE_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEmoji(em)}
                  className="ms-squircle w-11 h-11 text-[20px] cursor-pointer transition-transform hover:scale-105"
                  style={{
                    background:
                      emoji === em
                        ? `color-mix(in srgb, ${color} 22%, var(--fill))`
                        : 'var(--fill)',
                    boxShadow: emoji === em ? `0 0 0 2px ${color}` : 'none',
                  }}
                >
                  <TelegramEmoji char={em} size={28} animated interactive={false} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
              Accent Color
            </label>
            <div className="flex flex-wrap gap-3">
              {COURSE_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={c.name}
                  onClick={() => setColor(c.value)}
                  className="w-9 h-9 rounded-full cursor-pointer transition-transform hover:scale-110"
                  style={{
                    background: c.value,
                    boxShadow:
                      color === c.value
                        ? '0 0 0 3px var(--bg-elevated), 0 0 0 5px var(--text)'
                        : 'none',
                  }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
              Target Date (optional)
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="ms-input"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setSheetOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingId ? 'Save Changes' : 'Create Course'}</Button>
          </div>
        </form>
      </Sheet>
    </div>
  );
}

export default CoursesPage;
