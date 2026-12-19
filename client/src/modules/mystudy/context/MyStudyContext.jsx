import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../core/context/AuthContext';
import {
  generateId,
  loadStudyState,
  saveStudyState,
} from '../data/repository';
import { computeStudyStats, getLocalDateKey } from '../data/dateUtils';
import { createInitialData } from '../data/defaults';

const MyStudyContext = createContext(null);

export function MyStudyProvider({ children }) {
  const { user } = useAuth();
  const userId = user?._id || user?.id || user?.email || 'local';

  const [state, setState] = useState(null);
  const [hydrated, setHydrated] = useState(false);
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved' | 'saving'
  const saveTimerRef = useRef(null);

  useEffect(() => {
    let active = true;
    loadStudyState(userId).then((loaded) => {
      if (active) {
        setState(loaded);
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, [userId]);

  const updateState = useCallback(
    (updater) => {
      setState((prev) => {
        if (!prev) return prev;
        const next = typeof updater === 'function' ? updater(prev) : updater;
        setSaveStatus('saving');
        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        saveTimerRef.current = setTimeout(async () => {
          await saveStudyState(next, userId);
          setSaveStatus('saved');
        }, 250);
        return next;
      });
    },
    [userId]
  );

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  // Derived study stats (streak, heatmap, totals)
  const stats = useMemo(() => {
    if (!state) return null;
    return computeStudyStats({
      sessions: state.studySessions,
      topics: state.topics,
      thresholdMinutes: state.settings.streakThresholdMinutes,
      timeZone: state.settings.timezone,
    });
  }, [state]);

  // ── Courses CRUD ──────────────────────────────────────────────────────────
  const addCourse = useCallback(
    (course) => {
      const created = {
        id: generateId('course'),
        title: course.title.trim(),
        emoji: course.emoji || '📚',
        color: course.color || '#0071e3',
        targetDate: course.targetDate || '',
        createdAt: new Date().toISOString(),
      };
      updateState((prev) => ({ ...prev, courses: [...prev.courses, created] }));
      return created;
    },
    [updateState]
  );

  const updateCourse = useCallback(
    (id, patch) => {
      updateState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }));
    },
    [updateState]
  );

  const deleteCourse = useCallback(
    (id) => {
      updateState((prev) => ({
        ...prev,
        courses: prev.courses.filter((c) => c.id !== id),
        topics: prev.topics.filter((t) => t.courseId !== id),
        playlists: prev.playlists.filter((p) => p.courseId !== id),
      }));
    },
    [updateState]
  );

  // ── Topics CRUD & Reordering ──────────────────────────────────────────────
  const addTopic = useCallback(
    (topic) => {
      const created = {
        id: generateId('topic'),
        courseId: topic.courseId,
        name: topic.name.trim(),
        videoUrl: topic.videoUrl || '',
        videoId: topic.videoId || '',
        status: topic.status || 'not_started',
        order: topic.order ?? 999,
        lastTimestamp: 0,
        timeSpentSeconds: 0,
        dueDate: topic.dueDate || '',
        tags: Array.isArray(topic.tags) ? topic.tags : [],
        notesBlocks: null,
        notesMarkdown: topic.notesMarkdown || '',
        updatedAt: new Date().toISOString(),
      };
      updateState((prev) => {
        const count = prev.topics.filter((t) => t.courseId === topic.courseId).length;
        return {
          ...prev,
          topics: [...prev.topics, { ...created, order: count }],
        };
      });
      return created;
    },
    [updateState]
  );

  const updateTopic = useCallback(
    (id, patch, opts = {}) => {
      updateState((prev) => {
        const dateKey = getLocalDateKey(new Date(), prev.settings.timezone);
        let extraSessions = [];

        const nextTopics = prev.topics.map((t) => {
          if (t.id !== id) return t;
          const next = { ...t, ...patch, updatedAt: new Date().toISOString() };
          if (patch.status === 'done' && t.status !== 'done') {
            extraSessions.push({
              id: generateId('sess'),
              date: dateKey,
              minutes: 0,
              topicId: id,
              kind: 'topic_done',
              createdAt: new Date().toISOString(),
            });
          }
          if (opts.logNoteEdit) {
            const alreadyLoggedToday = prev.studySessions.some(
              (s) => s.date === dateKey && s.topicId === id && s.kind === 'note_edit'
            );
            if (!alreadyLoggedToday) {
              extraSessions.push({
                id: generateId('sess'),
                date: dateKey,
                minutes: 0,
                topicId: id,
                kind: 'note_edit',
                createdAt: new Date().toISOString(),
              });
            }
          }
          return next;
        });

        return {
          ...prev,
          topics: nextTopics,
          studySessions: extraSessions.length
            ? [...prev.studySessions, ...extraSessions]
            : prev.studySessions,
          lastWatchedTopicId: opts.setLastWatched ? id : prev.lastWatchedTopicId,
        };
      });
    },
    [updateState]
  );

  const deleteTopic = useCallback(
    (id) => {
      let deletedSnapshot = null;
      updateState((prev) => {
        deletedSnapshot = prev.topics.find((t) => t.id === id) || null;
        return {
          ...prev,
          topics: prev.topics.filter((t) => t.id !== id),
          lastWatchedTopicId: prev.lastWatchedTopicId === id ? null : prev.lastWatchedTopicId,
        };
      });
      return deletedSnapshot;
    },
    [updateState]
  );

  const restoreTopic = useCallback(
    (topic) => {
      if (!topic) return;
      updateState((prev) => ({
        ...prev,
        topics: [...prev.topics, topic],
      }));
    },
    [updateState]
  );

  const reorderCourseTopics = useCallback(
    (courseId, orderedIds) => {
      updateState((prev) => ({
        ...prev,
        topics: prev.topics.map((t) => {
          if (t.courseId !== courseId) return t;
          const idx = orderedIds.indexOf(t.id);
          return idx === -1 ? t : { ...t, order: idx };
        }),
      }));
    },
    [updateState]
  );

  // ── Study Sessions ────────────────────────────────────────────────────────
  const logStudySession = useCallback(
    ({ minutes = 0, topicId = null, kind = 'video', date }) => {
      updateState((prev) => {
        const dateKey = date || getLocalDateKey(new Date(), prev.settings.timezone);
        return {
          ...prev,
          studySessions: [
            ...prev.studySessions,
            {
              id: generateId('sess'),
              date: dateKey,
              minutes: Math.max(0, Math.round(minutes)),
              topicId,
              kind,
              createdAt: new Date().toISOString(),
            },
          ],
        };
      });
    },
    [updateState]
  );

  // ── Playlists CRUD ────────────────────────────────────────────────────────
  const addPlaylist = useCallback(
    (pl) => {
      const created = {
        id: generateId('pl'),
        title: pl.title.trim(),
        courseId: pl.courseId || '',
        playlistUrl: pl.playlistUrl,
        playlistId: pl.playlistId,
        completedVideoIds: [],
        createdAt: new Date().toISOString(),
      };
      updateState((prev) => ({ ...prev, playlists: [created, ...prev.playlists] }));
      return created;
    },
    [updateState]
  );

  const deletePlaylist = useCallback(
    (id) => {
      updateState((prev) => ({
        ...prev,
        playlists: prev.playlists.filter((p) => p.id !== id),
      }));
    },
    [updateState]
  );

  // ── Standalone Notes CRUD ─────────────────────────────────────────────────
  const addNote = useCallback(
    (note = {}) => {
      const created = {
        id: generateId('note'),
        title: note.title?.trim() || 'Untitled Note',
        tags: Array.isArray(note.tags) ? note.tags : [],
        pinned: Boolean(note.pinned),
        blocks: note.blocks || null,
        markdown: note.markdown || '',
        updatedAt: new Date().toISOString(),
      };
      updateState((prev) => ({ ...prev, notes: [created, ...prev.notes] }));
      return created;
    },
    [updateState]
  );

  const updateNote = useCallback(
    (id, patch) => {
      updateState((prev) => {
        const dateKey = getLocalDateKey(new Date(), prev.settings.timezone);
        const alreadyLogged = prev.studySessions.some(
          (s) => s.date === dateKey && s.kind === 'note_edit'
        );
        return {
          ...prev,
          notes: prev.notes.map((n) =>
            n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
          ),
          studySessions: alreadyLogged
            ? prev.studySessions
            : [
                ...prev.studySessions,
                {
                  id: generateId('sess'),
                  date: dateKey,
                  minutes: 0,
                  topicId: null,
                  kind: 'note_edit',
                  createdAt: new Date().toISOString(),
                },
              ],
        };
      });
    },
    [updateState]
  );

  const deleteNote = useCallback(
    (id) => {
      updateState((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== id),
      }));
    },
    [updateState]
  );

  // ── Reminders CRUD ────────────────────────────────────────────────────────
  const addReminder = useCallback(
    (rem) => {
      const created = {
        id: generateId('rem'),
        title: rem.title.trim(),
        date: rem.date,
        time: rem.time || '20:00',
        repeat: rem.repeat || 'none',
        done: false,
        courseId: rem.courseId || '',
        createdAt: new Date().toISOString(),
      };
      updateState((prev) => ({ ...prev, reminders: [created, ...prev.reminders] }));
      return created;
    },
    [updateState]
  );

  const updateReminder = useCallback(
    (id, patch) => {
      updateState((prev) => ({
        ...prev,
        reminders: prev.reminders.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      }));
    },
    [updateState]
  );

  const deleteReminder = useCallback(
    (id) => {
      updateState((prev) => ({
        ...prev,
        reminders: prev.reminders.filter((r) => r.id !== id),
      }));
    },
    [updateState]
  );

  // ── Settings & Backup ─────────────────────────────────────────────────────
  const updateSettings = useCallback(
    (patch) => {
      updateState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
      }));
    },
    [updateState]
  );

  const replaceAllState = useCallback(
    async (nextState) => {
      setState(nextState);
      await saveStudyState(nextState, userId);
    },
    [userId]
  );

  const resetToStarterData = useCallback(async () => {
    const fresh = createInitialData();
    setState(fresh);
    await saveStudyState(fresh, userId);
  }, [userId]);

  const value = {
    state,
    hydrated,
    saveStatus,
    stats,
    user,
    addCourse,
    updateCourse,
    deleteCourse,
    addTopic,
    updateTopic,
    deleteTopic,
    restoreTopic,
    reorderCourseTopics,
    logStudySession,
    addPlaylist,
    deletePlaylist,
    addNote,
    updateNote,
    deleteNote,
    addReminder,
    updateReminder,
    deleteReminder,
    updateSettings,
    replaceAllState,
    resetToStarterData,
  };

  return <MyStudyContext.Provider value={value}>{children}</MyStudyContext.Provider>;
}

export function useMyStudy() {
  const ctx = useContext(MyStudyContext);
  if (!ctx) throw new Error('useMyStudy must be used within MyStudyProvider');
  return ctx;
}
