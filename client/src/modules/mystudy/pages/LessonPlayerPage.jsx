import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Brain,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Focus,
  Link2,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { extractYouTubeVideoId, fetchVideoMetadata } from '../data/youtube';
import { formatDuration } from '../data/dateUtils';
import SegmentedControl from '../components/ui/SegmentedControl';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Sheet from '../components/ui/Sheet';
import { TelegramEmoji } from '../components/ui/TelegramEmoji';
import VideoNotesPanel from '../components/player/VideoNotesPanel';
import { useToast } from '../components/ui/Toast';

// Lazy-load heavy video player & BlockNote editor so main site bundle is unaffected
const YouTubePlayer = lazy(() => import('../components/player/YouTubePlayer'));
const StudyNotesEditor = lazy(() => import('../components/notes/StudyNotesEditor'));

export function LessonPlayerPage() {
  const { courseId, topicId } = useParams();
  const navigate = useNavigate();
  const {
    state,
    updateTopic,
    logStudySession,
    addVideoNote,
    deleteVideoNote,
    addDoubt,
    toggleDoubtResolved,
    deleteDoubt,
    addFlashcard,
  } = useMyStudy();
  const { showToast } = useToast();

  const [showSidebar, setShowSidebar] = useState(false);
  const [theatreMode, setTheatreMode] = useState(() => {
    try {
      return typeof window !== 'undefined' && window.localStorage.getItem('mystudy_theatre') === '1';
    } catch {
      return false;
    }
  });
  const toggleTheatreMode = useCallback(() => {
    setTheatreMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('mystudy_theatre', next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);
  const [showUrlEditor, setShowUrlEditor] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [cardSheetOpen, setCardSheetOpen] = useState(false);
  const [cardFront, setCardFront] = useState('');
  const [cardBack, setCardBack] = useState('');
  const [timestampReq, setTimestampReq] = useState(null);
  const [activeSeekSec, setActiveSeekSec] = useState(null);
  const accumulatedSecRef = useRef(0);
  const playerRef = useRef(null);

  const course = state?.courses.find((c) => c.id === courseId);
  const courseTopics = useMemo(() => {
    if (!state) return [];
    return state.topics
      .filter((t) => t.courseId === courseId)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [state, courseId]);

  const currentIndex = courseTopics.findIndex((t) => t.id === topicId);
  const topic = currentIndex >= 0 ? courseTopics[currentIndex] : null;
  const prevTopic = currentIndex > 0 ? courseTopics[currentIndex - 1] : null;
  const nextTopic =
    currentIndex >= 0 && currentIndex < courseTopics.length - 1
      ? courseTopics[currentIndex + 1]
      : null;

  const doneCount = useMemo(
    () => courseTopics.filter((t) => t.status === 'done').length,
    [courseTopics]
  );
  const coursePct = courseTopics.length
    ? Math.round((doneCount / courseTopics.length) * 100)
    : 0;

  const topicDoubts = useMemo(
    () => (state?.doubts || []).filter((d) => d.topicId === topicId),
    [state, topicId]
  );
  const openDoubtsCount = useMemo(
    () => topicDoubts.filter((d) => !d.resolved).length,
    [topicDoubts]
  );

  // Keyboard shortcuts: T (Focus/Theatre), [ / ] (Prev / Next lesson)
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target?.isContentEditable) return;
      if (e.key.toLowerCase() === 't' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        toggleTheatreMode();
      } else if (e.key === '[' && prevTopic) {
        navigate(`/mystudy/course/${courseId}/lesson/${prevTopic.id}`);
      } else if (e.key === ']' && nextTopic) {
        navigate(`/mystudy/course/${courseId}/lesson/${nextTopic.id}`);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [courseId, prevTopic, nextTopic, navigate, toggleTheatreMode]);

  const isDark =
    state?.settings?.theme === 'dark' ||
    (state?.settings?.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const handleProgress = useCallback(
    (time, deltaSeconds) => {
      if (!topic) return;
      accumulatedSecRef.current += deltaSeconds;
      if (accumulatedSecRef.current >= 60) {
        const mins = Math.floor(accumulatedSecRef.current / 60);
        accumulatedSecRef.current -= mins * 60;
        logStudySession({ minutes: mins, topicId: topic.id, kind: 'video' });
      }
      updateTopic(
        topic.id,
        {
          lastTimestamp: Math.floor(time),
          timeSpentSeconds: (topic.timeSpentSeconds || 0) + deltaSeconds,
          status:
            topic.status === 'not_started' && deltaSeconds > 0
              ? 'in_progress'
              : topic.status,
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
      showToast({
        type: 'error',
        message: 'Enter a valid YouTube URL (watch, youtu.be, shorts, or embed).',
      });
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
    setShowUrlEditor(false);
    showToast({ type: 'success', message: 'Video attached to lesson!' });
  };

  const handleSaveTitle = (e) => {
    e?.preventDefault?.();
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== topic.name) {
      updateTopic(topic.id, { name: trimmed });
      showToast({ type: 'success', message: 'Lesson title updated' });
    }
    setEditingTitle(false);
  };

  const handleSaveFlashcard = (e) => {
    e.preventDefault();
    if (!cardFront.trim() || !cardBack.trim()) return;
    addFlashcard({
      front: cardFront.trim(),
      back: cardBack.trim(),
      courseId: course.id,
      topicId: topic.id,
      tags: topic.tags || [],
    });
    setCardFront('');
    setCardBack('');
    setCardSheetOpen(false);
    showToast({ type: 'success', message: 'Flashcard created for this lesson!' });
  };

  if (!state) return null;
  if (!course || !topic) {
    return (
      <Card className="p-10 text-center space-y-3">
        <p className="text-[18px] font-semibold">Lesson not found</p>
        <Button variant="secondary" onClick={() => navigate('/mystudy/courses')}>
          Back to Courses
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      {/* ── Top Navigation & Action Bar ──────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/mystudy/course/${course.id}`}
          className="inline-flex items-center gap-2 text-[14px] font-medium shrink-0 hover:opacity-80 transition-opacity"
          style={{ color: course.color || 'var(--blue)' }}
        >
          <ArrowLeft size={16} />
          <TelegramEmoji char={course.emoji} size={18} animated={false} interactive={false} />
          <span>{course.title}</span>
        </Link>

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
            onClick={() => setCardSheetOpen(true)}
            title="Create flashcard for this lesson"
          >
            <Brain size={14} />
            <span className="hidden sm:inline">Flashcard</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              const template = `\n\n## Feynman Check: ${topic.name}\n- **Explain it simply:** \n- **Gaps in my understanding:** \n- **Analogies:** \n`;
              updateTopic(topic.id, { notesMarkdown: (topic.notesMarkdown || '') + template });
              setTimestampReq({ id: Date.now(), label: 'Feynman Note' });
              showToast({ type: 'success', message: 'Feynman template inserted!' });
            }}
          >
            <Sparkles size={14} />
            <span className="hidden sm:inline">Feynman</span>
          </Button>

          {topic.videoId && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowUrlEditor((v) => !v)}
              title="Change YouTube video URL"
            >
              <Link2 size={14} />
              <span className="hidden sm:inline">Video URL</span>
            </Button>
          )}

          <Button
            variant="secondary"
            size="sm"
            onClick={toggleTheatreMode}
            title="Theatre mode (T)"
          >
            <Focus size={14} />
            <span className="hidden sm:inline">{theatreMode ? 'Exit Theatre' : 'Theatre'}</span>
          </Button>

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

      {/* ── Lesson Title + Metadata Pills ────────────────────────────────── */}
      <div className="space-y-2.5">
        {editingTitle ? (
          <form onSubmit={handleSaveTitle} className="flex items-center gap-2 max-w-2xl">
            <input
              autoFocus
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={handleSaveTitle}
              className="ms-input text-[22px] sm:text-[26px] font-bold py-2"
              aria-label="Edit lesson title"
            />
            <Button type="submit" size="sm">Save</Button>
          </form>
        ) : (
          <div className="flex items-start gap-2.5 group">
            <h1
              className="text-[26px] sm:text-[34px] font-bold tracking-tight leading-tight cursor-pointer"
              onClick={() => {
                setTitleDraft(topic.name);
                setEditingTitle(true);
              }}
              title="Click to rename lesson"
            >
              {topic.name}
            </h1>
            <button
              type="button"
              aria-label="Rename lesson"
              onClick={() => {
                setTitleDraft(topic.name);
                setEditingTitle(true);
              }}
              className="mt-2 w-8 h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-80 hover:opacity-100 hover:bg-[var(--fill)] transition-opacity cursor-pointer shrink-0"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Pencil size={14} />
            </button>
          </div>
        )}

        {/* Live Lesson Metadata Pills */}
        <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium ms-tabular">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full"
            style={{ background: `color-mix(in srgb, ${course.color || 'var(--blue)'} 14%, transparent)`, color: course.color || 'var(--blue)' }}
          >
            Lesson {currentIndex + 1} of {courseTopics.length}
          </span>

          {(topic.timeSpentSeconds || 0) > 0 && (
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full"
              style={{ background: 'var(--fill)', color: 'var(--text-secondary)' }}
            >
              <Clock size={12} />
              {formatDuration(topic.timeSpentSeconds)} watched
            </span>
          )}

          {topic.lastTimestamp > 10 && (
            <button
              type="button"
              onClick={() => playerRef.current?.seekTo?.(topic.lastTimestamp)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full cursor-pointer hover:opacity-85"
              style={{ background: 'var(--fill)', color: 'var(--text)' }}
            >
              <Play size={11} fill="currentColor" />
              Resume at {formatDuration(topic.lastTimestamp)}
            </button>
          )}

          {openDoubtsCount > 0 && (
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full"
              style={{ background: 'rgba(255, 149, 0, 0.14)', color: 'var(--orange)' }}
            >
              <Flag size={11} />
              {openDoubtsCount} open doubt{openDoubtsCount === 1 ? '' : 's'}
            </span>
          )}
        </div>
      </div>

      {/* ── Attach / Replace YouTube URL bar (only shown when needed or toggled) */}
      {(!topic.videoId || showUrlEditor) && (
        <form onSubmit={handleAttachVideo} className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <Link2
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-tertiary)' }}
            />
            <input
              autoFocus={showUrlEditor}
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
          <Button type="submit" variant="primary">
            {topic.videoId ? 'Update Video' : 'Load Video'}
          </Button>
          {showUrlEditor && topic.videoId && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowUrlEditor(false);
                setUrlDraft('');
              }}
              aria-label="Cancel video URL edit"
            >
              <X size={15} />
            </Button>
          )}
        </form>
      )}

      {/* ── Main Split View: Collapsible Sidebar + Player + Notes ────────── */}
      <div
        className={`grid grid-cols-1 gap-5 ${
          theatreMode
            ? ''
            : showSidebar
              ? 'xl:grid-cols-[256px_1fr]'
              : ''
        }`}
      >
        {/* Collapsible Course Topic Sidebar with Progress Bar */}
        {!theatreMode && showSidebar && (
          <aside
            className="hidden xl:flex flex-col rounded-[22px] p-3 max-h-[76vh] overflow-y-auto ms-scroll"
            style={{ background: 'var(--bg-elevated)', boxShadow: 'var(--shadow-sm)' }}
          >
            <div className="px-2 pb-3 mb-2 border-b space-y-2" style={{ borderColor: 'var(--separator)' }}>
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider">
                <span style={{ color: 'var(--text-tertiary)' }}>Lessons ({courseTopics.length})</span>
                <span className="ms-tabular" style={{ color: course.color || 'var(--blue)' }}>
                  {coursePct}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: 'var(--fill)' }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${coursePct}%`,
                    background: course.color || 'var(--blue)',
                  }}
                />
              </div>
            </div>

            <div className="space-y-0.5">
              {courseTopics.map((t, idx) => {
                const active = t.id === topic.id;
                const isDone = t.status === 'done';
                return (
                  <div
                    key={t.id}
                    className="flex items-center gap-2 px-2 py-2 rounded-[12px] text-[13px] transition-colors"
                    style={{
                      background: active
                        ? `color-mix(in srgb, ${course.color || 'var(--blue)'} 14%, var(--fill))`
                        : 'transparent',
                      color: active ? 'var(--text)' : 'var(--text-secondary)',
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    <button
                      type="button"
                      aria-label={isDone ? `Mark "${t.name}" not started` : `Mark "${t.name}" done`}
                      onClick={(e) => {
                        e.stopPropagation();
                        updateTopic(t.id, { status: isDone ? 'not_started' : 'done' });
                      }}
                      className="w-4.5 h-4.5 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                      style={{
                        background: isDone ? 'var(--green)' : 'transparent',
                        border: isDone ? 'none' : '1.5px solid var(--fill-strong)',
                        color: '#fff',
                      }}
                    >
                      {isDone && <Check size={10} strokeWidth={3} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/mystudy/course/${course.id}/lesson/${t.id}`)}
                      className="flex-1 text-left truncate cursor-pointer"
                    >
                      <span className="opacity-50 mr-1.5 ms-tabular text-[11px]">{idx + 1}.</span>
                      {t.name}
                    </button>
                  </div>
                );
              })}
            </div>
          </aside>
        )}

        {/* Video Hero (~72% width, max 1100px) Left + Notes Right */}
        <div
          className={`grid grid-cols-1 gap-5 ${
            theatreMode ? '' : 'lg:grid-cols-[minmax(0,2.7fr)_minmax(300px,1fr)]'
          }`}
        >
          <div className={`${theatreMode ? 'w-full' : 'w-full max-w-[1100px]'} space-y-4`}>
            <Suspense
              fallback={<div className="aspect-video w-full rounded-[28px] ms-skeleton" />}
            >
              <YouTubePlayer
                ref={playerRef}
                key={topic.videoId || topic.id}
                videoId={topic.videoId}
                startSeconds={topic.lastTimestamp}
                autoMarkDone={state.settings.autoMarkDoneOnEnd}
                theatreMode={theatreMode}
                onToggleTheatre={toggleTheatreMode}
                onProgress={handleProgress}
                onAddTimestampNote={(sec) => {
                  setTimestampReq({ id: Date.now(), label: formatDuration(sec) });
                  addVideoNote({
                    topicId: topic.id,
                    videoId: topic.videoId,
                    seconds: sec,
                    text: `Note at ${formatDuration(sec)}`,
                  });
                  showToast({ type: 'info', message: `Added note at ${formatDuration(sec)}` });
                }}
                onFlagDoubt={(sec) => {
                  addDoubt({
                    courseId: course.id,
                    topicId: topic.id,
                    videoId: topic.videoId,
                    seconds: sec,
                    text: `Doubt flagged at ${formatDuration(sec)}`,
                  });
                  showToast({ type: 'info', message: `Doubt flagged at ${formatDuration(sec)}` });
                }}
                onEnded={() => {
                  updateTopic(topic.id, { status: 'done' });
                  showToast({ type: 'success', message: 'Video finished — marked as done!' });
                }}
              />
            </Suspense>

            {/* Subtle keyboard shortcuts hint strip */}
            <div
              className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px]"
              style={{ color: 'var(--text-tertiary)' }}
            >
              <span><kbd className="px-1.5 py-0.5 rounded bg-[var(--fill)]">N</kbd> Note</span>
              <span><kbd className="px-1.5 py-0.5 rounded bg-[var(--fill)]">D</kbd> Doubt</span>
              <span><kbd className="px-1.5 py-0.5 rounded bg-[var(--fill)]">T</kbd> Focus</span>
              <span><kbd className="px-1.5 py-0.5 rounded bg-[var(--fill)]">[</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-[var(--fill)]">]</kbd> Prev / Next</span>
            </div>

            <VideoNotesPanel
              notes={(state.videoNotes || []).filter((n) => n.topicId === topic.id)}
              doubts={topicDoubts}
              activeSeconds={activeSeekSec}
              onSeek={(sec) => {
                setActiveSeekSec(sec);
                playerRef.current?.seekTo?.(sec);
              }}
              onAddNote={(text, isDoubt) => {
                const sec = Math.floor(
                  playerRef.current?.getCurrentTime?.() ?? topic.lastTimestamp ?? 0
                );
                if (isDoubt) {
                  addDoubt({
                    courseId: course.id,
                    topicId: topic.id,
                    videoId: topic.videoId,
                    seconds: sec,
                    text,
                  });
                } else {
                  addVideoNote({
                    topicId: topic.id,
                    videoId: topic.videoId,
                    seconds: sec,
                    text,
                  });
                }
                showToast({
                  type: 'success',
                  message: isDoubt ? 'Doubt saved' : 'Timestamp note saved',
                });
              }}
              onDeleteNote={deleteVideoNote}
              onToggleDoubt={toggleDoubtResolved}
              onDeleteDoubt={deleteDoubt}
            />
          </div>

          <div className={theatreMode ? 'w-full' : 'min-w-0'}>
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

      {/* ── Prev / Next Lesson Footer Bar ────────────────────────────────── */}
      {(prevTopic || nextTopic) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {prevTopic ? (
            <button
              type="button"
              onClick={() => navigate(`/mystudy/course/${course.id}/lesson/${prevTopic.id}`)}
              className="ms-card ms-card-interactive p-4 flex items-center gap-3 text-left cursor-pointer"
            >
              <ChevronLeft size={18} style={{ color: 'var(--text-tertiary)' }} />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
                  Previous Lesson
                </p>
                <p className="text-[14px] font-semibold truncate">{prevTopic.name}</p>
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextTopic && (
            <button
              type="button"
              onClick={() => navigate(`/mystudy/course/${course.id}/lesson/${nextTopic.id}`)}
              className="ms-card ms-card-interactive p-4 flex items-center justify-end gap-3 text-right cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: course.color || 'var(--blue)' }}>
                  Next Lesson
                </p>
                <p className="text-[14px] font-semibold truncate">{nextTopic.name}</p>
              </div>
              <ChevronRight size={18} style={{ color: course.color || 'var(--blue)' }} />
            </button>
          )}
        </div>
      )}

      {/* ── Quick Flashcard Sheet ────────────────────────────────────────── */}
      <Sheet
        isOpen={cardSheetOpen}
        onClose={() => setCardSheetOpen(false)}
        title="Quick Flashcard"
        subtitle={`Linked to "${topic.name}"`}
      >
        <form onSubmit={handleSaveFlashcard} className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Front (Question)
            </label>
            <textarea
              required
              autoFocus
              rows={2}
              value={cardFront}
              onChange={(e) => setCardFront(e.target.value)}
              placeholder="e.g. When should you use consistent hashing?"
              className="ms-input"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Back (Answer)
            </label>
            <textarea
              required
              rows={3}
              value={cardBack}
              onChange={(e) => setCardBack(e.target.value)}
              placeholder="e.g. To minimize key remapping when nodes join or leave a distributed cache."
              className="ms-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCardSheetOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add to Deck</Button>
          </div>
        </form>
      </Sheet>
    </div>
  );
}

export default LessonPlayerPage;
