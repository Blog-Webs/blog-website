import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Brain,
  Copy,
  Download,
  FileText,
  Pin,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { formatShortDate } from '../data/dateUtils';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import SegmentedControl from '../components/ui/SegmentedControl';
import Sheet from '../components/ui/Sheet';
import { useToast } from '../components/ui/Toast';

const StudyNotesEditor = lazy(() => import('../components/notes/StudyNotesEditor'));

const NOTE_TEMPLATES = [
  {
    id: 'blank',
    label: 'Blank',
    title: 'Untitled Note',
    tags: [],
    markdown: '',
  },
  {
    id: 'feynman',
    label: 'Feynman',
    title: 'Feynman Check: ',
    tags: ['feynman'],
    markdown: `## Explain it simply\nWrite this concept as if teaching a beginner.\n\n## Gaps in my understanding\n- \n\n## Analogies & Examples\n- \n`,
  },
  {
    id: 'system-design',
    label: 'System Design',
    title: 'System Design: ',
    tags: ['system-design'],
    markdown: `## Functional Requirements\n- \n\n## Non-Functional Requirements\n- Latency, Availability, Consistency\n\n## High-Level Architecture\n- \n\n## Data Model & Storage\n- \n\n## Trade-offs & Bottlenecks\n- \n`,
  },
  {
    id: 'lecture',
    label: 'Lecture',
    title: 'Lecture Notes: ',
    tags: ['lecture'],
    markdown: `## Key Takeaways\n- \n\n## Important Concepts\n- \n\n## Questions / Doubts\n- \n\n## Action Items\n- [ ] \n`,
  },
];

function getWordCount(md = '') {
  const clean = String(md)
    .replace(/[#*_`~>\-[\]()]/g, ' ')
    .trim();
  if (!clean) return 0;
  return clean.split(/\s+/).length;
}

function getPreview(md = '') {
  const lines = String(md)
    .split('\n')
    .map((l) => l.replace(/^#+\s*/, '').replace(/^[-*]\s*/, '').replace(/[*_`]/g, '').trim())
    .filter(Boolean);
  return lines[0] || 'Empty note — click to start writing…';
}

export function NotesPage() {
  const { state, addNote, updateNote, deleteNote, addFlashcard } = useMyStudy();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeId, setActiveId] = useState(
    () => searchParams.get('note') || state?.notes?.[0]?.id || null
  );
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'pinned'
  const [selectedTag, setSelectedTag] = useState('all');
  const [sortBy, setSortBy] = useState('updated'); // 'updated' | 'title'
  const [cardSheetOpen, setCardSheetOpen] = useState(false);
  const [cardFront, setCardFront] = useState('');
  const [cardBack, setCardBack] = useState('');

  useEffect(() => {
    const qNote = searchParams.get('note');
    if (qNote) setActiveId(qNote);
  }, [searchParams]);

  const allTags = useMemo(() => {
    const set = new Set();
    for (const n of state?.notes || []) {
      for (const t of n.tags || []) {
        if (t) set.add(t);
      }
    }
    return ['all', ...Array.from(set).sort()];
  }, [state]);

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...(state?.notes || [])]
      .filter((n) => {
        if (filterMode === 'pinned' && !n.pinned) return false;
        if (selectedTag !== 'all' && !(n.tags || []).includes(selectedTag)) return false;
        if (q) {
          const hay = `${n.title} ${n.markdown || ''} ${(n.tags || []).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        if (sortBy === 'title') return (a.title || '').localeCompare(b.title || '');
        return (b.updatedAt || '').localeCompare(a.updatedAt || '');
      });
  }, [state, query, filterMode, selectedTag, sortBy]);

  if (!state) return null;

  const activeNote =
    filteredNotes.find((n) => n.id === activeId) ||
    state.notes.find((n) => n.id === activeId) ||
    filteredNotes[0] ||
    null;

  const isDark =
    state.settings.theme === 'dark' ||
    (state.settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const wordCount = activeNote ? getWordCount(activeNote.markdown) : 0;
  const readMins = Math.max(1, Math.ceil(wordCount / 200));

  const handleCreateFromTemplate = (tpl) => {
    const created = addNote({
      title: tpl.title,
      tags: tpl.tags,
      markdown: tpl.markdown,
    });
    setActiveId(created.id);
    setSearchParams({ note: created.id });
    showToast({ type: 'success', message: `Created ${tpl.label} note` });
  };

  const handleDuplicate = (note) => {
    const copy = addNote({
      title: `${note.title} (Copy)`,
      tags: [...(note.tags || [])],
      pinned: false,
      blocks: note.blocks,
      markdown: note.markdown,
    });
    setActiveId(copy.id);
    setSearchParams({ note: copy.id });
    showToast({ type: 'success', message: 'Note duplicated' });
  };

  const handleDelete = (note) => {
    const snapshot = { ...note };
    deleteNote(note.id);
    if (activeId === note.id) {
      const next = filteredNotes.find((n) => n.id !== note.id);
      setActiveId(next?.id || null);
      if (next) setSearchParams({ note: next.id });
      else setSearchParams({});
    }
    showToast({
      type: 'info',
      message: `Deleted "${note.title}"`,
      actionLabel: 'Undo',
      duration: 5000,
      onAction: () => {
        const restored = addNote({
          title: snapshot.title,
          tags: snapshot.tags,
          pinned: snapshot.pinned,
          blocks: snapshot.blocks,
          markdown: snapshot.markdown,
        });
        setActiveId(restored.id);
        setSearchParams({ note: restored.id });
      },
    });
  };

  const handleExportMarkdown = (note) => {
    const content = `# ${note.title}\n${note.tags?.length ? `\nTags: ${note.tags.map((t) => `#${t}`).join(' ')}\n` : ''}\n${note.markdown || ''}`;
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(note.title || 'note').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast({ type: 'success', message: 'Exported Markdown (.md)' });
  };

  const handleSaveFlashcard = (e) => {
    e.preventDefault();
    if (!cardFront.trim() || !cardBack.trim()) return;
    addFlashcard({
      front: cardFront.trim(),
      back: cardBack.trim(),
      tags: activeNote?.tags || [],
    });
    setCardFront('');
    setCardBack('');
    setCardSheetOpen(false);
    showToast({ type: 'success', message: 'Flashcard added to deck!' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight">Notes</h1>
          <p className="text-[15px] mt-1 ms-tabular" style={{ color: 'var(--text-secondary)' }}>
            {state.notes.length} note{state.notes.length === 1 ? '' : 's'} · Slash commands, checklists, code blocks &amp; Markdown export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {NOTE_TEMPLATES.slice(1).map((tpl) => (
            <Button
              key={tpl.id}
              variant="secondary"
              size="sm"
              onClick={() => handleCreateFromTemplate(tpl)}
            >
              <Sparkles size={13} />
              <span>{tpl.label}</span>
            </Button>
          ))}
          <Button onClick={() => handleCreateFromTemplate(NOTE_TEMPLATES[0])}>
            <Plus size={18} />
            <span>New Note</span>
          </Button>
        </div>
      </div>

      {/* Search / Filter / Sort Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-tertiary)' }}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, content, tags…"
              className="ms-input pl-10"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort notes"
            className="ms-input max-w-[150px] text-[13px]"
          >
            <option value="updated">Sort: Updated</option>
            <option value="title">Sort: Title (A–Z)</option>
          </select>
        </div>

        <SegmentedControl
          layoutId="ms-notes-filter"
          size="sm"
          value={filterMode}
          onChange={setFilterMode}
          options={[
            { value: 'all', label: `All (${state.notes.length})` },
            { value: 'pinned', label: `Pinned (${state.notes.filter((n) => n.pinned).length})` },
          ]}
          ariaLabel="Filter notes"
        />
      </div>

      {/* Tag Chips */}
      {allTags.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {allTags.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className="px-3 py-1 rounded-full text-[12px] font-medium cursor-pointer transition-colors"
                style={{
                  background: active ? 'var(--text)' : 'var(--fill)',
                  color: active ? 'var(--bg-elevated)' : 'var(--text-secondary)',
                }}
              >
                {tag === 'all' ? 'All Tags' : `#${tag}`}
              </button>
            );
          })}
        </div>
      )}

      {/* Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Notes List */}
        <div className="lg:col-span-4 space-y-2 max-h-[72vh] overflow-y-auto ms-scroll pr-0.5">
          {filteredNotes.length === 0 ? (
            <Card className="p-8 text-center space-y-3">
              <FileText size={26} className="mx-auto" style={{ color: 'var(--text-tertiary)' }} />
              <p className="text-[15px] font-medium">No notes match this filter.</p>
              <Button size="sm" onClick={() => handleCreateFromTemplate(NOTE_TEMPLATES[0])}>
                Create Note
              </Button>
            </Card>
          ) : (
            filteredNotes.map((note) => {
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
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5">
                      {note.pinned && (
                        <Pin size={12} style={{ color: 'var(--orange)', flexShrink: 0 }} />
                      )}
                      <p className="text-[15px] font-semibold truncate">{note.title || 'Untitled Note'}</p>
                    </div>
                    <p
                      className="text-[12px] line-clamp-2 leading-snug"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {getPreview(note.markdown)}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
                      {note.updatedAt && (
                        <span className="ms-tabular">
                          {formatShortDate(note.updatedAt.slice(0, 10))}
                        </span>
                      )}
                      {note.tags?.length > 0 && (
                        <span className="truncate">#{note.tags.slice(0, 3).join(' #')}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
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
                        handleDelete(note);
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
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <input
                  value={activeNote.title}
                  onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                  placeholder="Note title…"
                  className="flex-1 min-w-[200px] bg-transparent border-none outline-none text-[26px] sm:text-[30px] font-bold tracking-tight"
                  style={{ color: 'var(--text)' }}
                />

                <div className="flex items-center gap-1.5">
                  <span className="text-[12px] ms-tabular mr-1 hidden sm:inline" style={{ color: 'var(--text-tertiary)' }}>
                    {wordCount} words · {readMins} min read
                  </span>
                  <button
                    type="button"
                    title="Make flashcard from note"
                    aria-label="Make flashcard from note"
                    onClick={() => setCardSheetOpen(true)}
                    className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:bg-[var(--fill)]"
                    style={{ color: 'var(--blue)' }}
                  >
                    <Brain size={15} />
                  </button>
                  <button
                    type="button"
                    title="Duplicate note"
                    aria-label="Duplicate note"
                    onClick={() => handleDuplicate(activeNote)}
                    className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:bg-[var(--fill)]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <Copy size={15} />
                  </button>
                  <button
                    type="button"
                    title="Export Markdown (.md)"
                    aria-label="Export note as Markdown"
                    onClick={() => handleExportMarkdown(activeNote)}
                    className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:bg-[var(--fill)]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <Download size={15} />
                  </button>
                </div>
              </div>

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
            <Card className="p-12 text-center space-y-3">
              <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                Select or create a note to start writing.
              </p>
              <Button size="sm" onClick={() => handleCreateFromTemplate(NOTE_TEMPLATES[0])}>
                <Plus size={15} /> New Note
              </Button>
            </Card>
          )}
        </div>
      </div>

      {/* Quick Flashcard Sheet */}
      <Sheet
        isOpen={cardSheetOpen}
        onClose={() => setCardSheetOpen(false)}
        title="Make Flashcard"
        subtitle={activeNote ? `From "${activeNote.title}"` : 'Add to spaced repetition deck'}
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
              placeholder="Write a question from your note…"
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
              placeholder="Write the concise answer…"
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

export default NotesPage;
