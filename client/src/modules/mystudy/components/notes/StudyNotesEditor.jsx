import { useEffect, useRef, useState } from 'react';
import { useCreateBlockNote } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/mantine/style.css';
import { Download, Tag, X } from 'lucide-react';
import Button from '../ui/Button';

const appleDarkTheme = {
  colors: {
    editor: { text: '#f5f5f7', background: 'transparent' },
    menu: { text: '#f5f5f7', background: '#1c1c1e' },
    tooltip: { text: '#f5f5f7', background: '#2c2c2e' },
    hovered: { text: '#f5f5f7', background: '#2c2c2e' },
    selected: { text: '#ffffff', background: '#0a84ff' },
    disabled: { text: '#6e6e73', background: '#1c1c1e' },
    shadow: 'rgba(0, 0, 0, 0.5)',
    border: 'rgba(255, 255, 255, 0.12)',
    sideMenu: '#a1a1a6',
  },
  borderRadius: 12,
  fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif',
};

const appleLightTheme = {
  colors: {
    editor: { text: '#1d1d1f', background: 'transparent' },
    menu: { text: '#1d1d1f', background: '#ffffff' },
    tooltip: { text: '#1d1d1f', background: '#f5f5f7' },
    hovered: { text: '#1d1d1f', background: '#f2f2f7' },
    selected: { text: '#ffffff', background: '#0071e3' },
    disabled: { text: '#86868b', background: '#ffffff' },
    shadow: 'rgba(0, 0, 0, 0.1)',
    border: 'rgba(60, 60, 67, 0.14)',
    sideMenu: '#6e6e73',
  },
  borderRadius: 12,
  fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif',
};

/**
 * BlockNote rich block editor with:
 * - Headings, bullet/numbered lists, checklists, code blocks, quotes, dividers, tables, image URLs
 * - Slash menu `/` built-in
 * - Auto-save callback + Markdown export
 * - Tags editor
 */
export function StudyNotesEditor({
  docKey,
  initialBlocks,
  initialMarkdown = '',
  tags = [],
  onChangeTags,
  onSave,
  insertTimestampRequest,
  isDark = false,
  title = 'notes',
}) {
  const [savedLabel, setSavedLabel] = useState('Saved');
  const [tagDraft, setTagDraft] = useState('');
  const saveTimerRef = useRef(null);
  const initializedRef = useRef(false);

  const editor = useCreateBlockNote({
    initialContent:
      Array.isArray(initialBlocks) && initialBlocks.length > 0 ? initialBlocks : undefined,
  });

  // Load initial markdown into BlockNote when blocks are empty
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    if ((!initialBlocks || initialBlocks.length === 0) && initialMarkdown) {
      let cancelled = false;
      (async () => {
        try {
          const blocks = await Promise.resolve(editor.tryParseMarkdownToBlocks(initialMarkdown));
          if (!cancelled && Array.isArray(blocks) && blocks.length > 0) {
            editor.replaceBlocks(editor.document, blocks);
          }
        } catch {
          // Ignore markdown parse failures on malformed drafts
        }
      })();
      return () => {
        cancelled = true;
      };
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docKey]);

  // Insert timestamp note block when requested from YouTube player
  useEffect(() => {
    if (!insertTimestampRequest?.id) return;
    const text = `[${insertTimestampRequest.label}] `;
    try {
      const lastBlock = editor.document[editor.document.length - 1];
      editor.insertBlocks(
        [{ type: 'paragraph', content: [{ type: 'text', text, styles: { bold: true } }] }],
        lastBlock,
        'after'
      );
      setSavedLabel('Saving…');
    } catch {
      // ignore if editor is not ready
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [insertTimestampRequest?.id]);

  const handleChange = () => {
    setSavedLabel('Saving…');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      try {
        const blocks = editor.document;
        const markdown = await Promise.resolve(editor.blocksToMarkdownLossy(blocks));
        onSave?.({ blocks, markdown });
        setSavedLabel('Saved');
      } catch {
        setSavedLabel('Saved');
      }
    }, 450);
  };

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handleExportMarkdown = async () => {
    try {
      const md = await Promise.resolve(editor.blocksToMarkdownLossy(editor.document));
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'notes'}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  };

  const addTag = () => {
    const clean = tagDraft.trim().toLowerCase().replace(/^#/, '');
    if (!clean || tags.includes(clean)) {
      setTagDraft('');
      return;
    }
    onChangeTags?.([...tags, clean]);
    setTagDraft('');
  };

  return (
    <div
      className="rounded-[22px] flex flex-col overflow-hidden"
      style={{
        background: 'var(--bg-elevated)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      {/* Top Paper Toolbar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5"
        style={{ borderBottom: '1px solid var(--separator)' }}
      >
        <div className="flex items-center gap-2 text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: savedLabel === 'Saved' ? 'var(--green)' : 'var(--orange)' }}
          />
          <span>{savedLabel}</span>
          <span className="opacity-50">·</span>
          <span>Type &lsquo;/&rsquo; for blocks</span>
        </div>

        <Button variant="ghost" size="sm" onClick={handleExportMarkdown}>
          <Download size={14} />
          <span>Export .md</span>
        </Button>
      </div>

      {/* Tags Row */}
      {onChangeTags && (
        <div
          className="flex flex-wrap items-center gap-1.5 px-4 py-2"
          style={{ borderBottom: '1px solid var(--separator)' }}
        >
          <Tag size={13} style={{ color: 'var(--text-tertiary)' }} />
          {tags.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[12px] font-medium"
              style={{ background: 'var(--fill)', color: 'var(--text)' }}
            >
              #{t}
              <button
                type="button"
                aria-label={`Remove tag ${t}`}
                onClick={() => onChangeTags(tags.filter((x) => x !== t))}
                className="opacity-60 hover:opacity-100 cursor-pointer"
              >
                <X size={11} />
              </button>
            </span>
          ))}
          <input
            value={tagDraft}
            onChange={(e) => setTagDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder="Add tag…"
            className="bg-transparent border-none outline-none text-[12px] min-w-[76px] flex-1"
            style={{ color: 'var(--text)' }}
          />
        </div>
      )}

      {/* BlockNote Editor */}
      <div className="ms-editor-shell py-3 px-2 flex-1">
        <BlockNoteView
          editor={editor}
          theme={isDark ? appleDarkTheme : appleLightTheme}
          onChange={handleChange}
        />
      </div>
    </div>
  );
}

export default StudyNotesEditor;
