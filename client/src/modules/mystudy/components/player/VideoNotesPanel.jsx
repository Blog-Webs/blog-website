import { useState } from 'react';
import { Check, Clock, Flag, Plus, Trash2 } from 'lucide-react';
import { formatDuration } from '../../data/dateUtils';
import Button from '../ui/Button';
import SegmentedControl from '../ui/SegmentedControl';

export function VideoNotesPanel({
  notes = [],
  doubts = [],
  onSeek,
  onAddNote,
  onDeleteNote,
  onToggleDoubt,
  onDeleteDoubt,
  activeSeconds = null,
}) {
  const [tab, setTab] = useState('notes');
  const [draft, setDraft] = useState('');

  const sortedNotes = [...notes].sort((a, b) => a.seconds - b.seconds);
  const sortedDoubts = [...doubts].sort((a, b) => a.seconds - b.seconds);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onAddNote?.(draft.trim(), tab === 'doubts');
    setDraft('');
  };

  return (
    <div
      className="rounded-[22px] p-4 space-y-3"
      style={{ background: 'var(--bg-elevated)', boxShadow: 'var(--shadow-sm)' }}
    >
      <div className="flex items-center justify-between gap-2">
        <SegmentedControl
          layoutId="ms-video-panel-tab"
          size="sm"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'notes', label: `Timestamps (${sortedNotes.length})` },
            { value: 'doubts', label: `Doubts (${sortedDoubts.length})` },
          ]}
        />
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            tab === 'notes'
              ? 'Save a note at current video time…'
              : 'Describe what you didn’t understand…'
          }
          className="ms-input text-[14px]"
        />
        <Button type="submit" size="sm" aria-label="Save timestamped entry">
          <Plus size={15} />
        </Button>
      </form>

      {tab === 'notes' ? (
        sortedNotes.length === 0 ? (
          <p className="text-[13px] py-3 text-center" style={{ color: 'var(--text-tertiary)' }}>
            Press <kbd className="px-1.5 py-0.5 rounded bg-black/10">N</kbd> while watching to capture a timestamped note.
          </p>
        ) : (
          <ul className="space-y-1.5 max-h-[240px] overflow-y-auto ms-scroll">
            {sortedNotes.map((n) => {
              const highlighted = activeSeconds !== null && Math.abs(activeSeconds - n.seconds) <= 2;
              return (
                <li
                  key={n.id}
                  className="flex items-start gap-2.5 px-3 py-2 rounded-[12px] transition-colors"
                  style={{ background: highlighted ? 'color-mix(in srgb, var(--blue) 14%, transparent)' : 'var(--fill)' }}
                >
                  <button
                    type="button"
                    onClick={() => onSeek?.(n.seconds)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ms-tabular shrink-0 cursor-pointer"
                    style={{ background: 'var(--bg-elevated)', color: 'var(--blue)' }}
                  >
                    <Clock size={11} />
                    {formatDuration(n.seconds)}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSeek?.(n.seconds)}
                    className="flex-1 text-left text-[13px] leading-snug cursor-pointer"
                    style={{ color: 'var(--text)' }}
                  >
                    {n.text}
                  </button>
                  <button
                    type="button"
                    aria-label="Delete note"
                    onClick={() => onDeleteNote?.(n.id)}
                    className="opacity-50 hover:opacity-100 cursor-pointer shrink-0"
                    style={{ color: 'var(--red)' }}
                  >
                    <Trash2 size={13} />
                  </button>
                </li>
              );
            })}
          </ul>
        )
      ) : sortedDoubts.length === 0 ? (
        <p className="text-[13px] py-3 text-center" style={{ color: 'var(--text-tertiary)' }}>
          Press <kbd className="px-1.5 py-0.5 rounded bg-black/10">D</kbd> while watching to flag a doubt timestamp.
        </p>
      ) : (
        <ul className="space-y-1.5 max-h-[240px] overflow-y-auto ms-scroll">
          {sortedDoubts.map((d) => (
            <li
              key={d.id}
              className="flex items-start gap-2.5 px-3 py-2 rounded-[12px]"
              style={{ background: 'var(--fill)' }}
            >
              <button
                type="button"
                aria-label={d.resolved ? 'Mark doubt unresolved' : 'Mark doubt resolved'}
                onClick={() => onToggleDoubt?.(d.id)}
                className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 cursor-pointer"
                style={{
                  background: d.resolved ? 'var(--green)' : 'transparent',
                  border: d.resolved ? 'none' : '1.5px solid var(--orange)',
                  color: '#fff',
                }}
              >
                {d.resolved && <Check size={11} strokeWidth={3} />}
              </button>
              <button
                type="button"
                onClick={() => onSeek?.(d.seconds)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ms-tabular shrink-0 cursor-pointer"
                style={{ background: 'var(--bg-elevated)', color: 'var(--orange)' }}
              >
                <Flag size={10} />
                {formatDuration(d.seconds)}
              </button>
              <span
                className={`flex-1 text-[13px] leading-snug ${d.resolved ? 'line-through opacity-55' : ''}`}
              >
                {d.text}
              </span>
              <button
                type="button"
                aria-label="Delete doubt"
                onClick={() => onDeleteDoubt?.(d.id)}
                className="opacity-50 hover:opacity-100 cursor-pointer shrink-0"
                style={{ color: 'var(--red)' }}
              >
                <Trash2 size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default VideoNotesPanel;
