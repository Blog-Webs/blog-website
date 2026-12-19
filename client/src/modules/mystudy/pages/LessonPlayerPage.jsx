import { lazy, Suspense, useCallback, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  PanelLeftClose,
  PanelLeftOpen,
  Link2,
} from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { extractYouTubeVideoId, fetchVideoMetadata } from '../data/youtube';
import { formatDuration } from '../data/dateUtils';
import SegmentedControl from '../components/ui/SegmentedControl';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { useToast } from '../components/ui/Toast';

// Lazy-load heavy video player & BlockNote editor so main site bundle is unaffected
const YouTubePlayer = lazy(() => import('../components/player/YouTubePlayer'));
const StudyNotesEditor = lazy(() => import('../components/notes/StudyNotesEditor'));

export function LessonPlayerPage() {
  const { courseId, topicId } = useParams();
  const navigate = useNavigate();
  const { state, updateTopic, logStudySession } = useMyStudy();
  const { showToast } = useToast();

  const [showSidebar, setShowSidebar] = useState(true);
  const [theatreMode, setTheatreMode] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [timestampReq, setTimestampReq] = useState(null);
  const accumulatedSecRef = useRef(0);

  const course = state?.courses.find((c) => c.id === courseId);
  const courseTopics = useMemo(() => {
    if (!state) return [];
    return state.topics
      .filter((t) => t.courseId === courseId)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [state, courseId]);

  const topic = courseTopics.find((t) => t.id === topicId);

  const isDark =
    state?.settings?.theme === 'dark' ||
    (state?.settings?.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const handleProgress = useCallback(
    (time, deltaSeconds) => {
      if (!topic) return;
      accumulatedSecRef.current += deltaSeconds;
      const shouldLogMinute = accumulatedSecRef.current >= 60;
      if (shouldLogMinute) {
        const mins = Math.floor(accumulatedSecRef.current / 60);
        accumulatedSecRef.current -= mins * 60;
        logStudySession({ minutes: mins, topicId: topic.id, kind: 'video' });
      }
      updateTopic(
        topic.id,
        {
          lastTimestamp: Math.floor(time),
          timeSpentSeconds: (topic.timeSpentSeconds || 0) + deltaSeconds,
          status: topic.status === 'not_started' && deltaSeconds > 0 ? 'in_progress' : topic.status,
        },
        { setLastWatched: true }
      );
    },
    [topic, updateTopic, logStudySession]
  );

  const handleAttachVideo = async (e) => {
    e.preventDefault();
    const id = extractYouTubeVideoId(urlDraft);
    if (!id) {
      showToast({ type: 'error', message: 'Enter a valid YouTube URL (watch, youtu.be, shorts, or embed).' });
      return;
    }
    const meta = await fetchVideoMetadata(id);
    updateTopic(
      topic.id,
      {
        videoUrl: urlDraft.trim(),
        videoId: id,
        ...(meta?.title && topic.name.toLowerCase().startsWith('untitled')
          ? { name: meta.title }
          : {}),
      },
      { setLastWatched: true }
    );
    setUrlDraft('');
    showToast({ type: 'success', message: 'Video attached to lesson!' });
  };

  if (!state) return null;
  if (!course || !topic) {
    return (
      <Card className="p-10 text-center">
        <p className="text-[18px] font-semibold mb-2">Lesson not found</p>
        <Button variant="secondary" onClick={() => navigate('/mystudy/courses')}>
          Back to Courses
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to={`/mystudy/course/${course.id}`}
            className="inline-flex items-center gap-1.5 text-[14px] font-medium shrink-0"
            style={{ color: 'var(--blue)' }}
          >
            <ArrowLeft size={16} />
            <span>{course.emoji} {course.title}</span>
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            layoutId={`ms-topic-status-${topic.id}`}
            size="sm"
            value={topic.status}
            onChange={(status) => {
              updateTopic(topic.id, { status });
              if (status === 'done') {
                showToast({ type: 'success', message: 'Lesson marked as done!' });
              }
            }}
            options={[
              { value: 'not_started', label: 'Not started' },
              { value: 'in_progress', label: 'In progress' },
              { value: 'done', label: 'Done' },
            ]}
            ariaLabel="Lesson status"
          />

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowSidebar((s) => !s)}
            className="hidden xl:inline-flex"
            aria-label="Toggle lesson list"
          >
            {showSidebar ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
          </Button>
        </div>
      </div>

      {/* Lesson Title */}
      <h1 className="text-[26px] sm:text-[32px] font-bold tracking-tight leading-tight">
        {topic.name}
      </h1>

      {/* Attach / Replace YouTube URL inline bar */}
      <form onSubmit={handleAttachVideo} className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Link2
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--text-tertiary)' }}
          />
          <input
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder={
              topic.videoId
                ? 'Paste a new YouTube URL to replace video…'
                : 'Paste a YouTube video URL to play inside this page…'
            }
            className="ms-input pl-10"
          />
        </div>
        <Button type="submit" variant="secondary">
          {topic.videoId ? 'Update Video' : 'Load Video'}
        </Button>
      </form>

      {/* Main Split View: Collapsible Sidebar + Player + Notes */}
      <div
        className={`grid grid-cols-1 gap-5 ${
          theatreMode
            ? ''
            : showSidebar
              ? 'xl:grid-cols-[240px_1fr]'
              : ''
        }`}
      >
        {/* Collapsible Course Topic Sidebar */}
        {!theatreMode && showSidebar && (
          <aside
            className="hidden xl:flex flex-col rounded-[22px] p-2.5 max-h-[72vh] overflow-y-auto ms-scroll"
            style={{ background: 'var(--bg-elevated)', boxShadow: 'var(--shadow-sm)' }}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-2" style={{ color: 'var(--text-tertiary)' }}>
              Lessons ({courseTopics.length})
            </p>
            {courseTopics.map((t) => {
              const active = t.id === topic.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => navigate(`/mystudy/course/${course.id}/lesson/${t.id}`)}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-[12px] text-left text-[13px] cursor-pointer transition-colors"
                  style={{
                    background: active ? 'var(--fill)' : 'transparent',
                    color: active ? 'var(--text)' : 'var(--text-secondary)',
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  <span
                    className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      background: t.status === 'done' ? 'var(--green)' : 'transparent',
                      border: t.status === 'done' ? 'none' : '1.5px solid var(--fill-strong)',
                      color: '#fff',
                    }}
                  >
                    {t.status === 'done' && <Check size={10} strokeWidth={3} />}
                  </span>
                  <span className="truncate">{t.name}</span>
                </button>
              );
            })}
          </aside>
        )}

        {/* Video Left + Notes Right */}
        <div
          className={`grid grid-cols-1 gap-5 ${
            theatreMode ? '' : 'lg:grid-cols-12'
          }`}
        >
          <div className={theatreMode ? 'w-full' : 'lg:col-span-7'}>
            <Suspense
              fallback={<div className="aspect-video rounded-[28px] ms-skeleton" />}
            >
              <YouTubePlayer
                key={topic.videoId || topic.id}
                videoId={topic.videoId}
                startSeconds={topic.lastTimestamp}
                autoMarkDone={state.settings.autoMarkDoneOnEnd}
                theatreMode={theatreMode}
                onToggleTheatre={() => setTheatreMode((m) => !m)}
                onProgress={handleProgress}
                onAddTimestampNote={(sec) => {
                  setTimestampReq({ id: Date.now(), label: formatDuration(sec) });
                  showToast({ type: 'info', message: `Inserted timestamp ${formatDuration(sec)}` });
                }}
                onEnded={() => {
                  updateTopic(topic.id, { status: 'done' });
                  showToast({ type: 'success', message: 'Video finished — marked as done!' });
                }}
              />
            </Suspense>
          </div>

          <div className={theatreMode ? 'w-full' : 'lg:col-span-5'}>
            <Suspense
              fallback={<div className="h-[380px] rounded-[22px] ms-skeleton" />}
            >
              <StudyNotesEditor
                key={topic.id}
                docKey={topic.id}
                title={topic.name}
                initialBlocks={topic.notesBlocks}
                initialMarkdown={topic.notesMarkdown}
                tags={topic.tags || []}
                onChangeTags={(tags) => updateTopic(topic.id, { tags })}
                insertTimestampRequest={timestampReq}
                isDark={isDark}
                onSave={({ blocks, markdown }) =>
                  updateTopic(
                    topic.id,
                    { notesBlocks: blocks, notesMarkdown: markdown },
                    { logNoteEdit: true }
                  )
                }
              />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LessonPlayerPage;
