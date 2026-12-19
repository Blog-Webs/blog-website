import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  ExternalLink,
  Info,
  ListVideo,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { extractYouTubePlaylistId, importPlaylistVideos } from '../data/youtube';
import PlaylistEmbed from '../components/player/PlaylistEmbed';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Sheet from '../components/ui/Sheet';
import { TelegramEmoji } from '../components/ui/TelegramEmoji';
import { useToast } from '../components/ui/Toast';

export function PlaylistsPage() {
  const { state, addPlaylist, deletePlaylist, addTopic } = useMyStudy();
  const { showToast } = useToast();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [playlistUrl, setPlaylistUrl] = useState('');
  const [courseId, setCourseId] = useState('');
  const [importing, setImporting] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCourse, setFilterCourse] = useState('all');
  const [copiedId, setCopiedId] = useState(null);

  const courseMap = useMemo(
    () => new Map((state?.courses || []).map((c) => [c.id, c])),
    [state?.courses]
  );

  const filteredPlaylists = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (state?.playlists || []).filter((pl) => {
      if (filterCourse !== 'all' && pl.courseId !== filterCourse) return false;
      if (q) {
        const course = courseMap.get(pl.courseId);
        const hay = `${pl.title} ${course?.title || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state?.playlists, searchQuery, filterCourse, courseMap]);

  if (!state) return null;

  const hasApiKey = Boolean(import.meta.env.VITE_YOUTUBE_API_KEY);
  const activePlaylist =
    filteredPlaylists.find((p) => p.id === activeId) ||
    state.playlists.find((p) => p.id === activeId) ||
    filteredPlaylists[0] ||
    null;
  const activeCourse = activePlaylist ? courseMap.get(activePlaylist.courseId) : null;
  const parsedUrlId = extractYouTubePlaylistId(playlistUrl);

  const handleAdd = (e) => {
    e.preventDefault();
    const playlistId = extractYouTubePlaylistId(playlistUrl);
    if (!playlistId) {
      showToast({
        type: 'error',
        message: 'Please paste a valid YouTube playlist URL (with ?list=...).',
      });
      return;
    }

    const created = addPlaylist({
      title: title.trim() || 'Saved YouTube Playlist',
      playlistUrl: playlistUrl.trim(),
      playlistId,
      courseId: courseId || state.courses[0]?.id || '',
    });

    setActiveId(created.id);
    setTitle('');
    setPlaylistUrl('');
    setSheetOpen(false);
    showToast({ type: 'success', message: 'Playlist saved and embedded!' });
  };

  const handleDelete = (pl) => {
    const snapshot = { ...pl };
    deletePlaylist(pl.id);
    if (activeId === pl.id) setActiveId(null);
    showToast({
      type: 'info',
      message: `Removed "${pl.title}"`,
      actionLabel: 'Undo',
      duration: 5000,
      onAction: () => {
        const restored = addPlaylist({
          title: snapshot.title,
          playlistUrl: snapshot.playlistUrl,
          playlistId: snapshot.playlistId,
          courseId: snapshot.courseId,
        });
        setActiveId(restored.id);
      },
    });
  };

  const handleCopyUrl = async (pl) => {
    try {
      const url = pl.playlistUrl || `https://www.youtube.com/playlist?list=${pl.playlistId}`;
      await navigator.clipboard.writeText(url);
      setCopiedId(pl.id);
      showToast({ type: 'success', message: 'Playlist link copied!' });
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleImportToCourse = async (pl) => {
    if (!pl.courseId) {
      showToast({ type: 'error', message: 'Assign this playlist to a course first.' });
      return;
    }
    setImporting(true);
    const result = await importPlaylistVideos(pl.playlistId, 50);
    setImporting(false);

    if (!result.configured) {
      showToast({
        type: 'info',
        message: 'Add VITE_YOUTUBE_API_KEY in client/.env to bulk-import playlist videos as topics.',
      });
      return;
    }
    if (result.error) {
      showToast({ type: 'error', message: result.error });
      return;
    }
    for (const item of result.items) {
      addTopic({
        courseId: pl.courseId,
        name: item.title,
        videoUrl: `https://www.youtube.com/watch?v=${item.videoId}`,
        videoId: item.videoId,
      });
    }
    showToast({
      type: 'success',
      message: `Imported ${result.items.length} lessons into course!`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight">Playlists</h1>
          <p className="text-[15px] mt-1 ms-tabular" style={{ color: 'var(--text-secondary)' }}>
            {state.playlists.length} saved playlist{state.playlists.length === 1 ? '' : 's'} · Watch in-page with next/previous controls.
          </p>
        </div>
        <Button
          onClick={() => {
            setCourseId(filterCourse !== 'all' ? filterCourse : state.courses[0]?.id || '');
            setSheetOpen(true);
          }}
        >
          <Plus size={18} />
          <span>Add Playlist</span>
        </Button>
      </div>

      {/* Honest API Key Status Hint */}
      {!hasApiKey && (
        <div
          className="rounded-[18px] p-4 flex items-start gap-3 text-[13px]"
          style={{ background: 'var(--fill)', color: 'var(--text-secondary)' }}
        >
          <Info size={16} className="shrink-0 mt-0.5" style={{ color: 'var(--blue)' }} />
          <p className="leading-relaxed">
            Embedded playlist playback works out of the box with no API key. Optional: set{' '}
            <code className="px-1.5 py-0.5 rounded bg-black/10">VITE_YOUTUBE_API_KEY</code> in{' '}
            <code>client/.env</code> to bulk-import individual playlist videos as trackable course lessons.
          </p>
        </div>
      )}

      {/* Search & Course Filter Bar */}
      {state.playlists.length > 0 && (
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
              placeholder="Search playlists or courses…"
              className="ms-input pl-10"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFilterCourse('all')}
              className="px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer transition-colors"
              style={{
                background: filterCourse === 'all' ? 'var(--text)' : 'var(--fill)',
                color: filterCourse === 'all' ? 'var(--bg-elevated)' : 'var(--text-secondary)',
              }}
            >
              All ({state.playlists.length})
            </button>
            {state.courses.map((c) => {
              const count = state.playlists.filter((p) => p.courseId === c.id).length;
              if (!count) return null;
              const active = filterCourse === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setFilterCourse(c.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer transition-colors"
                  style={{
                    background: active ? c.color : 'var(--fill)',
                    color: active ? '#fff' : 'var(--text-secondary)',
                  }}
                >
                  <TelegramEmoji char={c.emoji} size={15} animated={false} interactive={false} />
                  <span>{c.title.split(' ')[0]} ({count})</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {state.playlists.length === 0 ? (
        <Card className="p-12 text-center">
          <div
            className="ms-squircle w-14 h-14 mx-auto mb-4"
            style={{ background: 'var(--fill)', color: 'var(--purple)' }}
          >
            <ListVideo size={24} />
          </div>
          <p className="text-[18px] font-semibold mb-1">No playlists saved yet.</p>
          <p className="text-[14px] mb-5" style={{ color: 'var(--text-secondary)' }}>
            Paste any YouTube playlist link to watch without leaving MyStudy.
          </p>
          <Button onClick={() => setSheetOpen(true)}>
            <Plus size={16} /> Add Playlist
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* List */}
          <div className="lg:col-span-4 space-y-2.5">
            {filteredPlaylists.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
                  No playlists match your filter.
                </p>
              </Card>
            ) : (
              filteredPlaylists.map((pl) => {
                const active = activePlaylist?.id === pl.id;
                const course = courseMap.get(pl.courseId);
                return (
                  <Card
                    key={pl.id}
                    interactive
                    onClick={() => setActiveId(pl.id)}
                    className="p-4 flex items-center justify-between gap-3"
                    style={{
                      boxShadow: active ? '0 0 0 2px var(--blue)' : 'var(--shadow-sm)',
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="ms-squircle w-10 h-10 shrink-0"
                        style={{
                          background: course
                            ? `color-mix(in srgb, ${course.color} 18%, transparent)`
                            : 'var(--fill)',
                        }}
                      >
                        {course ? (
                          <TelegramEmoji char={course.emoji} size={22} animated={false} interactive={false} />
                        ) : (
                          <ListVideo size={18} style={{ color: 'var(--purple)' }} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold truncate">{pl.title}</p>
                        <p className="text-[12px] truncate" style={{ color: 'var(--text-secondary)' }}>
                          {course ? course.title : 'Unassigned'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label={`Delete playlist ${pl.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(pl);
                      }}
                      className="w-8 h-8 rounded-full flex items-center justify-center opacity-60 hover:opacity-100 cursor-pointer shrink-0"
                      style={{ color: 'var(--red)' }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </Card>
                );
              })
            )}
          </div>

          {/* Embedded Player */}
          <div className="lg:col-span-8 space-y-4">
            {activePlaylist && (
              <>
                <PlaylistEmbed
                  playlistId={activePlaylist.playlistId}
                  title={activePlaylist.title}
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <h2 className="text-[20px] font-semibold truncate">{activePlaylist.title}</h2>
                    {activeCourse && (
                      <Link
                        to={`/mystudy/course/${activeCourse.id}`}
                        className="inline-flex items-center gap-1.5 text-[12px] font-medium hover:opacity-80"
                        style={{ color: activeCourse.color }}
                      >
                        <TelegramEmoji char={activeCourse.emoji} size={14} animated={false} interactive={false} />
                        <span>Open {activeCourse.title}</span>
                      </Link>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleCopyUrl(activePlaylist)}
                    >
                      {copiedId === activePlaylist.id ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copiedId === activePlaylist.id ? 'Copied' : 'Copy Link'}</span>
                    </Button>
                    <a
                      href={
                        activePlaylist.playlistUrl ||
                        `https://www.youtube.com/playlist?list=${activePlaylist.playlistId}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-[var(--r-sm)] text-[13px] font-medium transition-colors"
                      style={{ background: 'var(--fill)', color: 'var(--text)' }}
                    >
                      <ExternalLink size={14} />
                      <span>YouTube</span>
                    </a>
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={importing}
                      onClick={() => handleImportToCourse(activePlaylist)}
                    >
                      <Sparkles size={14} />
                      <span>Import as Lessons</span>
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <Sheet
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Add YouTube Playlist"
        subtitle="Embeds using youtube-nocookie.com with next/previous controls."
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Playlist URL
            </label>
            <input
              required
              autoFocus
              value={playlistUrl}
              onChange={(e) => setPlaylistUrl(e.target.value)}
              placeholder="https://www.youtube.com/playlist?list=PL..."
              className="ms-input"
            />
            {playlistUrl.trim() && (
              <p
                className="text-[12px] mt-1.5"
                style={{ color: parsedUrlId ? 'var(--green)' : 'var(--red)' }}
              >
                {parsedUrlId
                  ? `Valid playlist detected (${parsedUrlId})`
                  : 'No playlist ID found — make sure the URL includes ?list=...'}
              </p>
            )}
          </div>
          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Title
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. System Design Crash Course"
              className="ms-input"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Course (optional)
            </label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="ms-input"
            >
              <option value="">Select course…</option>
              {state.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.title}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setSheetOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Playlist</Button>
          </div>
        </form>
      </Sheet>
    </div>
  );
}

export default PlaylistsPage;
