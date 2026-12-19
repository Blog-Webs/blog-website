import { useState } from 'react';
import { ListVideo, Plus, Trash2, Sparkles, Info } from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { extractYouTubePlaylistId, importPlaylistVideos } from '../data/youtube';
import PlaylistEmbed from '../components/player/PlaylistEmbed';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Sheet from '../components/ui/Sheet';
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

  if (!state) return null;

  const hasApiKey = Boolean(import.meta.env.VITE_YOUTUBE_API_KEY);
  const activePlaylist =
    state.playlists.find((p) => p.id === activeId) || state.playlists[0] || null;

  const handleAdd = async (e) => {
    e.preventDefault();
    const playlistId = extractYouTubePlaylistId(playlistUrl);
    if (!playlistId) {
      showToast({ type: 'error', message: 'Please paste a valid YouTube playlist URL (with ?list=...).' });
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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight">Playlists</h1>
          <p className="text-[15px] mt-1" style={{ color: 'var(--text-secondary)' }}>
            Watch entire YouTube playlists in-page with next/previous controls.
          </p>
        </div>
        <Button onClick={() => setSheetOpen(true)}>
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* List */}
          <div className="lg:col-span-4 space-y-2.5">
            {state.playlists.map((pl) => {
              const active = activePlaylist?.id === pl.id;
              const course = state.courses.find((c) => c.id === pl.courseId);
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
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold truncate">{pl.title}</p>
                    <p className="text-[12px] truncate" style={{ color: 'var(--text-secondary)' }}>
                      {course ? `${course.emoji} ${course.title}` : 'Unassigned'}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete playlist ${pl.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePlaylist(pl.id);
                      showToast({ type: 'info', message: `Removed "${pl.title}"` });
                    }}
                    className="w-8 h-8 rounded-full flex items-center justify-center opacity-60 hover:opacity-100 cursor-pointer"
                    style={{ color: 'var(--red)' }}
                  >
                    <Trash2 size={15} />
                  </button>
                </Card>
              );
            })}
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
                  <h2 className="text-[20px] font-semibold">{activePlaylist.title}</h2>
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={importing}
                    onClick={() => handleImportToCourse(activePlaylist)}
                  >
                    <Sparkles size={14} />
                    <span>Import Videos as Lessons</span>
                  </Button>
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
