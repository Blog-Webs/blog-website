import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Reorder } from 'motion/react';
import {
  ArrowLeft,
  Check,
  GripVertical,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import {
  extractYouTubeVideoId,
  fetchVideoMetadata,
  getYouTubeThumbnail,
} from '../data/youtube';
import { formatDuration, formatShortDate } from '../data/dateUtils';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Sheet from '../components/ui/Sheet';
import { ProgressRing } from '../components/ui/ProgressRing';
import { TelegramEmoji } from '../components/ui/TelegramEmoji';
import { useToast } from '../components/ui/Toast';

export function CourseDetailPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const {
    state,
    addTopic,
    updateTopic,
    deleteTopic,
    restoreTopic,
    reorderCourseTopics,
  } = useMyStudy();
  const { showToast } = useToast();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [name, setName] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [fetchingMeta, setFetchingMeta] = useState(false);

  const course = state?.courses.find((c) => c.id === courseId);
  const topics = useMemo(() => {
    if (!state) return [];
    return state.topics
      .filter((t) => t.courseId === courseId)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [state, courseId]);

  if (!state) return null;
  if (!course) {
    return (
      <Card className="p-10 text-center">
        <p className="text-[18px] font-semibold mb-2">Course not found</p>
        <Button variant="secondary" onClick={() => navigate('/mystudy/courses')}>
          Back to Courses
        </Button>
      </Card>
    );
  }

  const doneCount = topics.filter((t) => t.status === 'done').length;
  const pct = topics.length ? Math.round((doneCount / topics.length) * 100) : 0;

  const handleVideoUrlChange = async (val) => {
    setVideoUrl(val);
    const id = extractYouTubeVideoId(val);
    if (id && !name.trim()) {
      setFetchingMeta(true);
      const meta = await fetchVideoMetadata(id);
      setFetchingMeta(false);
      if (meta?.title) {
        setName(meta.title);
        showToast({ type: 'success', message: 'Fetched video title from YouTube!' });
      }
    }
  };

  const handleAddTopic = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const videoId = extractYouTubeVideoId(videoUrl) || '';
    addTopic({
      courseId: course.id,
      name,
      videoUrl: videoUrl.trim(),
      videoId,
      dueDate,
    });
    setName('');
    setVideoUrl('');
    setDueDate('');
    setSheetOpen(false);
    showToast({ type: 'success', message: 'Lesson added to course' });
  };

  const toggleDone = (topic) => {
    const nextStatus = topic.status === 'done' ? 'not_started' : 'done';
    updateTopic(topic.id, { status: nextStatus });
    if (nextStatus === 'done') {
      showToast({ type: 'success', message: `Marked "${topic.name}" as done!` });
    }
  };

  const handleDelete = (topic) => {
    const snapshot = deleteTopic(topic.id);
    showToast({
      type: 'info',
      message: `Deleted "${topic.name}"`,
      actionLabel: 'Undo',
      onAction: () => restoreTopic(snapshot),
      duration: 5000,
    });
  };

  return (
    <div className="space-y-6">
      <Link
        to="/mystudy/courses"
        className="inline-flex items-center gap-1.5 text-[14px] font-medium hover:opacity-80"
        style={{ color: 'var(--blue)' }}
      >
        <ArrowLeft size={16} />
        <span>Courses</span>
      </Link>

      {/* Color-tinted Header */}
      <Card
        tintColor={course.color}
        className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
      >
        <div className="flex items-center gap-5">
          <div
            className="ms-squircle w-16 h-16 text-[32px]"
            style={{ background: `color-mix(in srgb, ${course.color} 20%, transparent)` }}
          >
            <TelegramEmoji char={course.emoji} size={40} animated label={course.title} />
          </div>
          <div>
            <h1 className="text-[28px] sm:text-[34px] font-bold tracking-tight leading-tight">
              {course.title}
            </h1>
            <p className="text-[14px] mt-1 ms-tabular" style={{ color: 'var(--text-secondary)' }}>
              {doneCount} of {topics.length} lessons completed
              {course.targetDate ? ` · Target ${formatShortDate(course.targetDate)}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <ProgressRing progress={pct} size={58} strokeWidth={5.5} color={course.color}>
            <span className="text-[13px] font-bold">{pct}%</span>
          </ProgressRing>
          <Button onClick={() => setSheetOpen(true)}>
            <Plus size={18} />
            <span>Add Lesson</span>
          </Button>
        </div>
      </Card>

      {/* Reorderable Grouped Inset List */}
      {topics.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-[17px] font-medium mb-1">No lessons yet.</p>
          <p className="text-[14px] mb-5" style={{ color: 'var(--text-secondary)' }}>
            Paste a YouTube link to begin. Titles are fetched automatically!
          </p>
          <Button onClick={() => setSheetOpen(true)}>
            <Plus size={16} /> Add First Lesson
          </Button>
        </Card>
      ) : (
        <div className="space-y-2">
          <p className="text-[12px] font-medium px-2" style={{ color: 'var(--text-tertiary)' }}>
            Drag the grip handle to reorder lessons. Tap a lesson to open the player and notes.
          </p>
          <div
            className="rounded-[var(--r-lg)] overflow-hidden"
            style={{ background: 'var(--bg-elevated)', boxShadow: 'var(--shadow-sm)' }}
          >
            <Reorder.Group
              axis="y"
              values={topics}
              onReorder={(newOrder) =>
                reorderCourseTopics(
                  course.id,
                  newOrder.map((t) => t.id)
                )
              }
              className="divide-y"
              style={{ borderColor: 'var(--separator)' }}
            >
              {topics.map((topic) => {
                const isDone = topic.status === 'done';
                return (
                  <Reorder.Item
                    key={topic.id}
                    value={topic}
                    whileDrag={{ scale: 1.02, boxShadow: 'var(--shadow-lg)', zIndex: 10 }}
                    className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--fill)]"
                    style={{ background: 'var(--bg-elevated)', borderColor: 'var(--separator)' }}
                  >
                    <GripVertical
                      size={16}
                      className="cursor-grab active:cursor-grabbing shrink-0"
                      style={{ color: 'var(--text-tertiary)' }}
                      aria-label="Drag to reorder"
                    />

                    {/* Done circle */}
                    <button
                      type="button"
                      onClick={() => toggleDone(topic)}
                      aria-label={isDone ? 'Mark not started' : 'Mark as done'}
                      className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-all"
                      style={{
                        background: isDone ? 'var(--green)' : 'transparent',
                        border: isDone ? '2px solid var(--green)' : '2px solid var(--fill-strong)',
                        color: '#ffffff',
                      }}
                    >
                      {isDone && <Check size={14} strokeWidth={3} />}
                    </button>

                    {/* Optional thumbnail */}
                    {topic.videoId && (
                      <img
                        src={getYouTubeThumbnail(topic.videoId)}
                        alt=""
                        className="w-16 aspect-video rounded-[8px] object-cover shrink-0 hidden sm:block"
                      />
                    )}

                    {/* Title + meta */}
                    <button
                      type="button"
                      onClick={() => navigate(`/mystudy/course/${course.id}/lesson/${topic.id}`)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <p
                        className={`text-[15px] font-medium truncate transition-opacity ${
                          isDone ? 'line-through opacity-60' : ''
                        }`}
                        style={{ color: 'var(--text)' }}
                      >
                        {topic.name}
                      </p>
                      <p className="text-[12px] ms-tabular truncate" style={{ color: 'var(--text-secondary)' }}>
                        {topic.status === 'done'
                          ? 'Done'
                          : topic.status === 'in_progress'
                            ? 'In progress'
                            : 'Not started'}
                        {topic.timeSpentSeconds > 0
                          ? ` · ${formatDuration(topic.timeSpentSeconds)} watched`
                          : ''}
                        {topic.dueDate ? ` · Due ${formatShortDate(topic.dueDate)}` : ''}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate(`/mystudy/course/${course.id}/lesson/${topic.id}`)}
                      aria-label={`Play ${topic.name}`}
                      className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
                      style={{ background: 'var(--fill)', color: course.color }}
                    >
                      <Play size={15} fill="currentColor" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(topic)}
                      aria-label={`Delete ${topic.name}`}
                      className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer opacity-60 hover:opacity-100"
                      style={{ color: 'var(--red)' }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </Reorder.Item>
                );
              })}
            </Reorder.Group>
          </div>
        </div>
      )}

      {/* Add Lesson Sheet */}
      <Sheet
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Add Lesson"
        subtitle="Paste a YouTube URL to auto-fill the title via free oEmbed."
      >
        <form onSubmit={handleAddTopic} className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              YouTube Video URL (optional)
            </label>
            <input
              value={videoUrl}
              onChange={(e) => handleVideoUrlChange(e.target.value)}
              placeholder="https://youtube.com/watch?v=... or youtu.be/..."
              className="ms-input"
            />
            {fetchingMeta && (
              <p className="text-[12px] mt-1.5" style={{ color: 'var(--blue)' }}>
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
              placeholder="e.g. Load Balancing Explained"
              className="ms-input"
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Target / Due Date (optional)
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="ms-input"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setSheetOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Lesson</Button>
          </div>
        </form>
      </Sheet>
    </div>
  );
}

export default CourseDetailPage;
