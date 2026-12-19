import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Brain, Code2, ExternalLink, FileText, Flag, PlayCircle, Search, Calendar, Bell, Settings } from 'lucide-react';
import { useMyStudy } from '../../context/MyStudyContext';
import { spring } from '../../config/motion';

export function CommandPalette({ isOpen, onClose }) {
  const { state } = useMyStudy();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    if (!state) return [];
    const q = query.trim().toLowerCase();

    const quick = [
      { id: 'q-today', type: 'Page', title: 'Today Dashboard', path: '/mystudy', icon: Calendar },
      { id: 'q-courses', type: 'Page', title: 'Courses', path: '/mystudy/courses', icon: BookOpen },
      { id: 'q-notes', type: 'Page', title: 'Notes', path: '/mystudy/notes', icon: FileText },
      { id: 'q-reminders', type: 'Page', title: 'Reminders', path: '/mystudy/reminders', icon: Bell },
      { id: 'q-settings', type: 'Page', title: 'Settings', path: '/mystudy/settings', icon: Settings },
    ];

    const courses = state.courses.map((c) => ({
      id: c.id,
      type: 'Course',
      title: `${c.emoji} ${c.title}`,
      subtitle: 'Course',
      path: `/mystudy/course/${c.id}`,
      icon: BookOpen,
    }));

    const topics = state.topics.map((t) => {
      const course = state.courses.find((c) => c.id === t.courseId);
      return {
        id: t.id,
        type: 'Lesson',
        title: t.name,
        subtitle: `${course?.title || 'Course'}${t.tags?.length ? ` · #${t.tags.join(' #')}` : ''}`,
        path: `/mystudy/course/${t.courseId}/lesson/${t.id}`,
        icon: PlayCircle,
        searchText: `${t.name} ${t.notesMarkdown || ''} ${(t.tags || []).join(' ')}`.toLowerCase(),
      };
    });

    const notes = state.notes.map((n) => ({
      id: n.id,
      type: 'Note',
      title: n.title,
      subtitle: n.tags?.length ? `#${n.tags.join(' #')}` : 'Standalone note',
      path: `/mystudy/notes?note=${n.id}`,
      icon: FileText,
      searchText: `${n.title} ${n.markdown || ''} ${(n.tags || []).join(' ')}`.toLowerCase(),
    }));

    const flashcards = (state.flashcards || []).map((c) => ({
      id: c.id,
      type: 'Card',
      title: c.front,
      subtitle: c.back,
      path: '/mystudy/flashcards',
      icon: Brain,
      searchText: `${c.front} ${c.back} ${(c.tags || []).join(' ')}`.toLowerCase(),
    }));

    const snippets = (state.snippets || []).map((s) => ({
      id: s.id,
      type: 'Snippet',
      title: s.title,
      subtitle: s.language,
      path: '/mystudy/tools',
      icon: Code2,
      searchText: `${s.title} ${s.language} ${s.code} ${(s.tags || []).join(' ')}`.toLowerCase(),
    }));

    const resources = (state.resources || []).map((r) => ({
      id: r.id,
      type: 'Resource',
      title: r.title,
      subtitle: r.url,
      path: '/mystudy/tools',
      icon: ExternalLink,
      searchText: `${r.title} ${r.url} ${(r.tags || []).join(' ')}`.toLowerCase(),
    }));

    const doubts = (state.doubts || []).map((d) => ({
      id: d.id,
      type: 'Doubt',
      title: d.text,
      subtitle: d.resolved ? 'Resolved' : 'Open doubt',
      path: '/mystudy/tools',
      icon: Flag,
      searchText: d.text.toLowerCase(),
    }));

    const all = [...courses, ...topics, ...notes, ...flashcards, ...snippets, ...resources, ...doubts, ...quick];
    if (!q) return all.slice(0, 10);
    return all
      .filter((item) => {
        const hay = item.searchText || `${item.title} ${item.subtitle || ''}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 14);
  }, [state, query]);

  const go = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-start justify-center pt-[12vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Global search"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0"
            style={{
              background: 'rgba(0, 0, 0, 0.42)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
            }}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={spring.snappy}
            className="relative z-10 w-full max-w-xl rounded-[24px] overflow-hidden ms-glass"
            style={{ boxShadow: 'var(--shadow-lg)' }}
          >
            <div
              className="flex items-center gap-3 px-4 py-3.5"
              style={{ borderBottom: '1px solid var(--separator)' }}
            >
              <Search size={18} style={{ color: 'var(--text-tertiary)' }} />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search courses, lessons, notes, tags…"
                className="flex-1 bg-transparent border-none outline-none text-[16px]"
                style={{ color: 'var(--text)' }}
              />
              <kbd
                className="hidden sm:inline-flex text-[11px] font-medium px-2 py-0.5 rounded-md"
                style={{ background: 'var(--fill)', color: 'var(--text-tertiary)' }}
              >
                ESC
              </kbd>
            </div>

            <div className="max-h-[55vh] overflow-y-auto ms-scroll p-2">
              {results.length === 0 ? (
                <div className="py-10 text-center text-[14px]" style={{ color: 'var(--text-secondary)' }}>
                  No matching courses, lessons, or notes.
                </div>
              ) : (
                results.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={`${item.type}-${item.id}`}
                      type="button"
                      onClick={() => go(item.path)}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[14px] text-left transition-colors cursor-pointer hover:bg-[var(--fill)]"
                    >
                      <Icon size={17} style={{ color: 'var(--blue)', flexShrink: 0 }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-medium truncate" style={{ color: 'var(--text)' }}>
                          {item.title}
                        </p>
                        {item.subtitle && (
                          <p className="text-[12px] truncate" style={{ color: 'var(--text-tertiary)' }}>
                            {item.subtitle}
                          </p>
                        )}
                      </div>
                      <span
                        className="text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0"
                        style={{ background: 'var(--fill)', color: 'var(--text-secondary)' }}
                      >
                        {item.type}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default CommandPalette;
