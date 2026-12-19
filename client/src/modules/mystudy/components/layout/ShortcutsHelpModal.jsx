import { useEffect } from 'react';
import Sheet from '../ui/Sheet';

const SHORTCUTS = [
  { keys: '⌘ / Ctrl + K', action: 'Global search (courses, notes, flashcards, snippets, doubts)' },
  { keys: '⌘ / Ctrl + \\', action: 'Collapse or expand desktop sidebar' },
  { keys: '⌘ / Ctrl + Shift + N', action: 'Quick capture (idea, link, to-do, note)' },
  { keys: 'N', action: 'Add timestamped note (on video player page)' },
  { keys: 'D', action: 'Flag a doubt timestamp (on video player page)' },
  { keys: 'Space', action: 'Flip flashcard (on Review page)' },
  { keys: '1 / 2 / 3 / 4', action: 'Rate flashcard: Again / Hard / Good / Easy' },
  { keys: '?', action: 'Show or hide this keyboard shortcuts guide' },
  { keys: 'Esc', action: 'Close any open modal, sheet, or search palette' },
];

export function ShortcutsHelpModal({ isOpen, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return;
      if (e.key === '?' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        onClose(!isOpen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  return (
    <Sheet
      isOpen={isOpen}
      onClose={() => onClose(false)}
      title="Keyboard Shortcuts"
      subtitle="Navigate and review faster without leaving your keyboard."
    >
      <div className="divide-y" style={{ borderColor: 'var(--separator)' }}>
        {SHORTCUTS.map((s) => (
          <div
            key={s.keys}
            className="flex items-center justify-between gap-4 py-3"
            style={{ borderColor: 'var(--separator)' }}
          >
            <span className="text-[14px]" style={{ color: 'var(--text)' }}>{s.action}</span>
            <kbd
              className="text-[12px] font-semibold px-2.5 py-1 rounded-[8px] shrink-0 font-mono"
              style={{ background: 'var(--fill)', color: 'var(--text)' }}
            >
              {s.keys}
            </kbd>
          </div>
        ))}
      </div>
    </Sheet>
  );
}

export default ShortcutsHelpModal;
