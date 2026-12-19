import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Pencil,
  Play,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { formatDuration, formatShortDate } from '../data/dateUtils';
import {
  extractYouTubeVideoId,
  fetchVideoMetadata,
  getYouTubeThumbnail,
} from '../data/youtube';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Sheet from '../components/ui/Sheet';
import { ProgressRing } from '../components/ui/ProgressRing';
import { useToast } from '../components/ui/Toast';

const COLUMNS = [
  { id: 'not_started', label: 'To Do', color: 'var(--text-secondary)', bg: 'var(--fill)' },
  { id: 'in_progress', label: 'Learning', color: 'var(--blue)', bg: 'rgba(0, 113, 227, 0.08)' },
  { id: 'revising', label: 'Revising', color: 'var(--orange)', bg: 'rgba(255, 149, 0, 0.08)' },
  { id: 'done', label: 'Done', color: 'var(--green)', bg: 'rgba(52, 199, 89, 0.08)' },
];

export function KanbanPage() {
  const {
    state,
    stats,
    addTopic,
    updateTopic,
    deleteTopic,
    restoreTopic,
  } = useMyStudy();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [draggingId, setDraggingId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Quick inline add per column
  const [quickCol, setQuickCol] = useState(null);
  const [quickTitle, setQuickTitle] = useState('');

  // Create / Edit Lesson Sheet
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [name, setName] = useState('');
  const [courseId, setCourseId] = useState('');
  const [status, setStatus] = useState('not_started');
  const [videoUrl, setVideoUrl] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [tagsDraft, setTagsDraft] = useState('');
  const [fetchingMeta, setFetchingMeta] = useState(false);

  const courseMap = useMemo(
    () => new Map((state?.courses || []).map((c) => [c.id, c])),
    [state?.courses]
  );

  const filteredTopics = useMemo(() => {
    if (!state) return [];
    const q = searchQuery.trim().toLowerCase();
    return state.topics.filter((t) => {
      if (selectedCourse !== 'all' && t.courseId !== selectedCourse) return false;
      if (q) {
        const hay = `${t.name} ${(t.tags || []).join(' ')}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [state, selectedCourse, searchQuery]);

  if (!state || !stats) return null;

  const doneCount = filteredTopics.filter((t) => t.status === 'done').length;
  const pct = filteredTopics.length
    ? Math.round((doneCount / filteredTopics.length) * 100)
    : 0;

  const moveTopic = (topic, targetStatus) => {
    if (topic.status === targetStatus) return;
    updateTopic(topic.id, { status: targetStatus });
    const colLabel = COLUMNS.find((c) => c.id === targetStatus)?.label || targetStatus;
    if (targetStatus === 'done') {
      showToast({ type: 'success', message: `Completed "${topic.name}"! +35 XP` });
    } else {
      showToast({ type: 'info', message: `Moved to ${colLabel}` });
    }
  };

  const onDropColumn = (colId) => {
    if (!draggingId) return;
    const topic = state.topics.find((t) => t.id === draggingId);
    if (topic) moveTopic(topic, colId);
    setDraggingId(null);
    setDragOverCol(null);
  };

  const handleQuickAdd = (e, colId) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    const targetCourse =
      selectedCourse !== 'all' ? selectedCourse : state.courses[0]?.id;
    if (!targetCourse) {
      showToast({ type: 'error', message: 'Create a course first.' });
      return;
    }
    addTopic({ courseId: targetCourse, name: quickTitle.trim(), status: colId });
    setQuickTitle('');
    setQuickCol(null);
    showToast({ type: 'success', message: 'Lesson added to board' });
  };

  const openCreateSheet = (defaultStatus = 'not_started') => {
    setEditingTopic(null);
    setName('');
    setCourseId(selectedCourse !== 'all' ? selectedCourse : state.courses[0]?.id || '');
    setStatus(defaultStatus);
    setVideoUrl('');
    setDueDate('');
    setTagsDraft('');
    setSheetOpen(true);
  };

  const openEditSheet = (topic) => {
    setEditingTopic(topic);
    setName(topic.name || '');
    setCourseId(topic.courseId || '');
    setStatus(topic.status || 'not_started');
    setVideoUrl(topic.videoUrl || '');
    setDueDate(topic.dueDate || '');
    setTagsDraft((topic.tags || []).join(', '));
    setSheetOpen(true);
  };

  const handleVideoUrlChange = async (val) => {
    setVideoUrl(val);
    const id = extractYouTubeVideoId(val);
    if (id && !name.trim()) {
      setFetchingMeta(true);
      const meta = await fetchVideoMetadata(id);
      setFetchingMeta(false);
      if (meta?.title) {
        setName(meta.title);
        showToast({ type: 'success', message: 'Fetched video title!' });
      }
    }
  };

  const handleSaveSheet = (e) => {
    e.preventDefault();
    if (!name.trim() || !courseId) return;
    const videoId = extractYouTubeVideoId(videoUrl) || '';
    const tags = tagsDraft
      .split(',')
      .map((t) => t.trim().toLowerCase().replace(/^#/, ''))
      .filter(Boolean);

    if (editingTopic) {
      updateTopic(editingTopic.id, {
        name: name.trim(),
        courseId,
        status,
        videoUrl: videoUrl.trim(),
        videoId,
        dueDate,
        tags,
      });
      showToast({ type: 'success', message: 'Lesson updated' });
    } else {
      addTopic({
        courseId,
        name: name.trim(),
        status,
        videoUrl: videoUrl.trim(),
        videoId,
        dueDate,
        tags,
      });
      showToast({ type: 'success', message: 'Lesson added to board!' });
    }
    setSheetOpen(false);
  };

  const handleDelete = (topic) => {
    const snap = deleteTopic(topic.id);
    showToast({
      type: 'info',
      message: `Deleted "${topic.name}"`,
      actionLabel: 'Undo',
      onAction: () => restoreTopic(snap),
      duration: 5000,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <ProgressRing progress={pct} size={58} strokeWidth={5} color="var(--green)">
            <span className="text-[12px] font-bold">{pct}%</span>
          </ProgressRing>
          <div>
            <h1 className="text-[34px] font-bold tracking-tight leading-tight">Study Board</h1>
            <p className="text-[14px] mt-0.5 ms-tabular" style={{ color: 'var(--text-secondary)' }}>
              {doneCount} of {filteredTopics.length} lessons completed · Drag cards or use arrows to move
            </p>
          </div>
        </div>

        <Button size="sm" onClick={() => openCreateSheet('not_started')}>
          <Plus size={16} /> New Lesson
        </Button>
      </div>

      {/* Search & Course Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--text-tertiary)' }}
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter lessons or #tags…"
            className="ms-input pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCourse('all')}
            className="px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer"
            style={{
              background: selectedCourse === 'all' ? 'var(--text)' : 'var(--fill)',
              color: selectedCourse === 'all' ? 'var(--bg-elevated)' : 'var(--text-secondary)',
            }}
          >
            All Courses
          </button>
          {state.courses.map((c) => {
            const active = selectedCourse === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCourse(c.id)}
                className="px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer"
                style={{
                  background: active ? c.color : 'var(--fill)',
                  color: active ? '#fff' : 'var(--text-secondary)',
                }}
              >
                {c.emoji} {c.title.split(' ')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4-Column Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {COLUMNS.map((col, colIdx) => {
          const items = filteredTopics
            .filter((t) => (t.status || 'not_started') === col.id)
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
          const isOver = dragOverCol === col.id;

          return (
            <div
              key={col.id}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverCol !== col.id) setDragOverCol(col.id);
              }}
              onDragLeave={() => setDragOverCol(null)}
              onDrop={() => onDropColumn(col.id)}
              className="rounded-[24px] p-3.5 space-y-3 min-h-[300px] transition-all"
              style={{
                background: col.bg,
                boxShadow: isOver ? `0 0 0 2px ${col.color}` : 'none',
              }}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between px-1.5">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ background: col.color }}
                  />
                  <span className="text-[13px] font-semibold" style={{ color: 'var(--text)' }}>
                    {col.label}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className="text-[12px] font-semibold ms-tabular px-2 py-0.5 rounded-full"
                    style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
                  >
                    {items.length}
                  </span>
                  <button
                    type="button"
                    aria-label={`Add lesson to ${col.label}`}
                    onClick={() => {
                      setQuickCol(quickCol === col.id ? null : col.id);
                      setQuickTitle('');
                    }}
                    className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[var(--bg-elevated)] cursor-pointer"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              {/* Inline Quick Add */}
              {quickCol === col.id && (
                <form
                  onSubmit={(e) => handleQuickAdd(e, col.id)}
                  className="rounded-[16px] p-2.5 space-y-2"
                  style={{ background: 'var(--bg-elevated)', boxShadow: 'var(--shadow-sm)' }}
                >
                  <input
                    autoFocus
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                    placeholder="Lesson title…"
                    className="ms-input text-[13px] min-h-[38px]"
                  />
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setQuickCol(null)}
                      className="text-[12px] px-2.5 py-1 rounded-full cursor-pointer"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Cancel
                    </button>
                    <Button type="submit" size="sm">Add</Button>
                  </div>
                </form>
              )}

              {/* Column Cards */}
              <div className="space-y-2.5">
                {items.length === 0 ? (
                  <p
                    className="text-[12px] text-center py-8 rounded-[16px]"
                    style={{ color: 'var(--text-tertiary)' }}
                  >
                    Drop lessons here
                  </p>
                ) : (
                  items.map((topic) => {
                    const course = courseMap.get(topic.courseId);
                    const overdue =
                      topic.dueDate &&
                      topic.status !== 'done' &&
                      topic.dueDate < stats.todayKey;

                    return (
                      <Card
                        key={topic.id}
                        draggable
                        onDragStart={() => setDraggingId(topic.id)}
                        onDragEnd={() => {
                          setDraggingId(null);
                          setDragOverCol(null);
                        }}
                        className="p-3.5 cursor-grab active:cursor-grabbing space-y-2.5 group"
                        style={{
                          opacity: draggingId === topic.id ? 0.5 : 1,
                        }}
                      >
                        {topic.videoId && (
                          <img
                            src={getYouTubeThumbnail(topic.videoId)}
                            alt=""
                            className="w-full aspect-video rounded-[10px] object-cover"
                          />
                        )}

                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/mystudy/course/${topic.courseId}/lesson/${topic.id}`)
                            }
                            className="text-left text-[14px] font-semibold leading-snug hover:opacity-80 cursor-pointer flex-1"
                          >
                            {topic.name}
                          </button>

                          <button
                            type="button"
                            aria-label="Edit lesson"
                            onClick={() => openEditSheet(topic)}
                            className="opacity-60 hover:opacity-100 p-1 rounded-full hover:bg-[var(--fill)] cursor-pointer shrink-0"
                          >
                            <Pencil size={13} />
                          </button>
                        </div>

                        {/* Course & Meta Pills */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          {course && (
                            <span
                              className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full"
                              style={{
                                background: `color-mix(in srgb, ${course.color} 14%, transparent)`,
                                color: course.color,
                              }}
                            >
                              {course.emoji} {course.title.split(' ')[0]}
                            </span>
                          )}

                          {topic.dueDate && (
                            <span
                              className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full ms-tabular"
                              style={{
                                background: overdue
                                  ? 'rgba(255,59,48,0.14)'
                                  : 'var(--fill)',
                                color: overdue ? 'var(--red)' : 'var(--text-secondary)',
                              }}
                            >
                              <Calendar size={10} />
                              {formatShortDate(topic.dueDate)}
                            </span>
                          )}

                          {topic.timeSpentSeconds > 0 && (
                            <span
                              className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full ms-tabular"
                              style={{ background: 'var(--fill)', color: 'var(--text-tertiary)' }}
                            >
                              <Clock size={10} />
                              {formatDuration(topic.timeSpentSeconds)}
                            </span>
                          )}
                        </div>

                        {/* Touch-friendly actions row */}
                        <div
                          className="flex items-center justify-between pt-2"
                          style={{ borderTop: '1px solid var(--separator)' }}
                        >
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={colIdx === 0}
                              aria-label="Move to previous column"
                              onClick={() => moveTopic(topic, COLUMNS[colIdx - 1].id)}
                              className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[var(--fill)] cursor-pointer disabled:opacity-25"
                            >
                              <ArrowLeft size={13} />
                            </button>
                            <button
                              type="button"
                              disabled={colIdx === COLUMNS.length - 1}
                              aria-label="Move to next column"
                              onClick={() => moveTopic(topic, COLUMNS[colIdx + 1].id)}
                              className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[var(--fill)] cursor-pointer disabled:opacity-25"
                            >
                              <ArrowRight size={13} />
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label="Open player"
                              onClick={() =>
                                navigate(`/mystudy/course/${topic.courseId}/lesson/${topic.id}`)
                              }
                              className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[var(--fill)] cursor-pointer"
                              style={{ color: 'var(--blue)' }}
                            >
                              <Play size={13} fill="currentColor" />
                            </button>
                            <button
                              type="button"
                              aria-label="Delete lesson"
                              onClick={() => handleDelete(topic)}
                              className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[var(--fill)] cursor-pointer opacity-60 hover:opacity-100"
                              style={{ color: 'var(--red)' }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </Card>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Lesson Sheet */}
      <Sheet
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editingTopic ? 'Edit Lesson' : 'New Lesson'}
        subtitle="Paste a YouTube link to auto-fill the lesson title."
      >
        <form onSubmit={handleSaveSheet} className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              YouTube URL (optional)
            </label>
            <input
              value={videoUrl}
              onChange={(e) => handleVideoUrlChange(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              className="ms-input"
            />
            {fetchingMeta && (
              <p className="text-[12px] mt-1" style={{ color: 'var(--blue)' }}>
                Fetching video title…
              </p>
            )}
          </div>

          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Lesson Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rate Limiting Algorithms"
              className="ms-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Course
              </label>
              <select
                required
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="ms-input"
              >
                {state.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Status Column
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="ms-input"
              >
                {COLUMNS.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Due Date (optional)
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="ms-input"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Tags (comma-separated)
              </label>
              <input
                value={tagsDraft}
                onChange={(e) => setTagsDraft(e.target.value)}
                placeholder="caching, redis"
                className="ms-input"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setSheetOpen(false)}>Cancel</Button>
            <Button type="submit">{editingTopic ? 'Save Changes' : 'Add Lesson'}</Button>
          </div>
        </form>
      </Sheet>
    </div>
  );
}

export default KanbanPage;
