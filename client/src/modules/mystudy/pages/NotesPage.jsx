import { lazy, Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Pin, Plus, Trash2 } from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';

const StudyNotesEditor = lazy(() => import('../components/notes/StudyNotesEditor'));

export function NotesPage() {
  const { state, addNote, updateNote, deleteNote } = useMyStudy();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeId, setActiveId] = useState(
    () => searchParams.get('note') || state?.notes?.[0]?.id || null
  );

  useEffect(() => {
    const qNote = searchParams.get('note');
    if (qNote) setActiveId(qNote);
  }, [searchParams]);

  if (!state) return null;

  const sortedNotes = [...state.notes].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return (b.updatedAt || '').localeCompare(a.updatedAt || '');
  });

  const activeNote =
    sortedNotes.find((n) => n.id === activeId) || sortedNotes[0] || null;

  const isDark =
    state.settings.theme === 'dark' ||
    (state.settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const handleCreateNote = () => {
    const created = addNote({ title: 'Untitled Note' });
    setActiveId(created.id);
    setSearchParams({ note: created.id });
    showToast({ type: 'success', message: 'New note created' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight">Notes</h1>
          <p className="text-[15px] mt-1" style={{ color: 'var(--text-secondary)' }}>
            Standalone Notion-like pages with slash commands, checklists, code blocks, and Markdown export.
          </p>
        </div>
        <Button onClick={handleCreateNote}>
          <Plus size={18} />
          <span>New Note</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Notes List */}
        <div className="lg:col-span-4 space-y-2">
          {sortedNotes.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-[15px] font-medium mb-3">No notes yet.</p>
              <Button size="sm" onClick={handleCreateNote}>
                Create first note
              </Button>
            </Card>
          ) : (
            sortedNotes.map((note) => {
              const selected = activeNote?.id === note.id;
              return (
                <Card
                  key={note.id}
                  interactive
                  onClick={() => {
                    setActiveId(note.id);
                    setSearchParams({ note: note.id });
                  }}
                  className="p-4 flex items-start justify-between gap-3"
                  style={{
                    boxShadow: selected ? '0 0 0 2px var(--blue)' : 'var(--shadow-sm)',
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      {note.pinned && (
                        <Pin size={12} style={{ color: 'var(--orange)', flexShrink: 0 }} />
                      )}
                      <p className="text-[15px] font-semibold truncate">{note.title}</p>
                    </div>
                    {note.tags?.length > 0 && (
                      <p className="text-[12px] truncate mt-1" style={{ color: 'var(--text-tertiary)' }}>
                        #{note.tags.join(' #')}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                      onClick={(e) => {
                        e.stopPropagation();
                        updateNote(note.id, { pinned: !note.pinned });
                      }}
                      className="w-7 h-7 rounded-full flex items-center justify-center opacity-60 hover:opacity-100 cursor-pointer"
                      style={{ color: note.pinned ? 'var(--orange)' : 'var(--text-secondary)' }}
                    >
                      <Pin size={14} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${note.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNote(note.id);
                        showToast({ type: 'info', message: 'Note deleted' });
                      }}
                      className="w-7 h-7 rounded-full flex items-center justify-center opacity-60 hover:opacity-100 cursor-pointer"
                      style={{ color: 'var(--red)' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </Card>
              );
            })
          )}
        </div>

        {/* Right Editor */}
        <div className="lg:col-span-8 space-y-3">
          {activeNote ? (
            <>
              <input
                value={activeNote.title}
                onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                placeholder="Note title…"
                className="w-full bg-transparent border-none outline-none text-[28px] font-bold tracking-tight px-1"
                style={{ color: 'var(--text)' }}
              />
              <Suspense fallback={<div className="h-[420px] rounded-[22px] ms-skeleton" />}>
                <StudyNotesEditor
                  key={activeNote.id}
                  docKey={activeNote.id}
                  title={activeNote.title}
                  initialBlocks={activeNote.blocks}
                  initialMarkdown={activeNote.markdown}
                  tags={activeNote.tags || []}
                  onChangeTags={(tags) => updateNote(activeNote.id, { tags })}
                  isDark={isDark}
                  onSave={({ blocks, markdown }) =>
                    updateNote(activeNote.id, { blocks, markdown })
                  }
                />
              </Suspense>
            </>
          ) : (
            <Card className="p-12 text-center">
              <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                Select or create a note to start writing.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default NotesPage;
