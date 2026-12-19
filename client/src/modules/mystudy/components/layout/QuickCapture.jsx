import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { useMyStudy } from '../../context/MyStudyContext';
import { sanitizeUrl } from '../../data/exports';
import { spring } from '../../config/motion';
import Sheet from '../ui/Sheet';
import Button from '../ui/Button';
import SegmentedControl from '../ui/SegmentedControl';
import { useToast } from '../ui/Toast';

export function QuickCapture() {
  const { addCapture, addNote, addResource } = useMyStudy();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState('idea');
  const [content, setContent] = useState('');
  const [url, setUrl] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    if (kind === 'note') {
      addNote({ title: content.trim(), markdown: '' });
    } else if (kind === 'link') {
      const safe = sanitizeUrl(url || content);
      if (safe) addResource({ title: content.trim(), url: safe });
    } else {
      addCapture({ kind, content, url: sanitizeUrl(url) });
    }
    setContent('');
    setUrl('');
    setOpen(false);
    showToast({ type: 'success', message: 'Captured!' });
  };

  return (
    <>
      <motion.button
        type="button"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        transition={spring.snappy}
        onClick={() => setOpen(true)}
        aria-label="Quick capture (Cmd/Ctrl+Shift+N)"
        title="Quick capture (Cmd/Ctrl+Shift+N)"
        className="fixed bottom-20 lg:bottom-6 right-5 z-40 w-13 h-13 rounded-full flex items-center justify-center text-white cursor-pointer"
        style={{
          background: 'linear-gradient(145deg, var(--blue), var(--indigo))',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <Plus size={24} strokeWidth={2.2} />
      </motion.button>

      <Sheet
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Quick Capture"
        subtitle="Save a link, idea, to-do, or standalone note from anywhere."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <SegmentedControl
            layoutId="ms-capture-kind"
            size="sm"
            value={kind}
            onChange={setKind}
            options={[
              { value: 'idea', label: 'Idea' },
              { value: 'link', label: 'Link' },
              { value: 'todo', label: 'To-do' },
              { value: 'note', label: 'Note' },
            ]}
          />
          <textarea
            required
            autoFocus
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write it down before you forget…"
            className="ms-input"
          />
          {kind === 'link' && (
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="ms-input"
            />
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Sheet>
    </>
  );
}

export default QuickCapture;
