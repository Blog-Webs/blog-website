import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../core/context/AuthContext';
import {
  fetchCloudStudyState,
  generateId,
  hasStudyData,
  loadStudyState,
  readSyncStudyState,
  saveCloudStudyState,
  saveStudyState,
} from '../data/repository';
import { computeStudyStats, getLocalDateKey } from '../data/dateUtils';
import { createInitialData } from '../data/defaults';
import {
  computeEnhancedStreak,
  computeLevelFromActivity,
  computeWeeklyGoalProgress,
  evaluateBadges,
} from '../data/goals';
import { getDueCards, scheduleSM2 } from '../data/srs';

const MyStudyContext = createContext(null);

export function MyStudyProvider({ children }) {
  const { user } = useAuth();
  const userId = user?._id || user?.id || user?.email || 'local';

  const [state, setState] = useState(() => readSyncStudyState(userId));
  const [hydrated, setHydrated] = useState(false);
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved' | 'saving' | 'synced'
  const saveTimerRef = useRef(null);
  const cloudTimerRef = useRef(null);
  const stateRef = useRef(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Load local immediately, then reconcile with cloud account state.
  // Safety rule: an EMPTY local workspace must NEVER overwrite a non-empty cloud workspace.
  const syncFromCloud = useCallback(async (localSnapshot) => {
    if (!user) return;
    const cloud = await fetchCloudStudyState();
    if (!cloud) return;

    const localHas = hasStudyData(localSnapshot);
    const cloudHas = hasStudyData(cloud.state);
    const localTs = localSnapshot?.updatedAt ? Date.parse(localSnapshot.updatedAt) : 0;
    const cloudTs = cloud.updatedAt ? Date.parse(cloud.updatedAt) : 0;

    if (cloud.state && ((cloudHas && !localHas) || (cloudTs > localTs && (cloudHas || !localHas)))) {
      const merged = { ...cloud.state, updatedAt: cloud.updatedAt || new Date().toISOString() };
      setState(merged);
      await saveStudyState(merged, userId);
      setSaveStatus('synced');
    } else if (!cloud.state && localHas) {
      const stamped = { ...localSnapshot, updatedAt: localSnapshot.updatedAt || new Date().toISOString() };
      const ok = await saveCloudStudyState(stamped);
      setSaveStatus(ok ? 'synced' : 'error');
    } else if (localSnapshot && localHas && localTs > cloudTs) {
      const ok = await saveCloudStudyState(localSnapshot);
      setSaveStatus(ok ? 'synced' : 'error');
    } else if (cloud.state) {
      setSaveStatus('synced');
    }
  }, [user, userId]);

  useEffect(() => {
    let active = true;
    loadStudyState(userId).then((loaded) => {
      if (!active) return;
      setState(loaded);
      setHydrated(true);
      if (user) {
        syncFromCloud(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, [userId, user, syncFromCloud]);

  // Re-sync when user returns to this tab/window or periodically every 30s
  useEffect(() => {
    if (!user) return undefined;
    const onFocus = () => {
      if (stateRef.current) syncFromCloud(stateRef.current);
    };
    const onVisibility = () => {
      if (!document.hidden && stateRef.current) syncFromCloud(stateRef.current);
    };
    const interval = window.setInterval(() => {
      if (!document.hidden && stateRef.current) syncFromCloud(stateRef.current);
    }, 30000);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(interval);
    };
  }, [user, syncFromCloud]);

  const updateState = useCallback(
    (updater) => {
      setState((prev) => {
        if (!prev) return prev;
        const rawNext = typeof updater === 'function' ? updater(prev) : updater;
        const next = { ...rawNext, updatedAt: new Date().toISOString() };
        setSaveStatus('saving');

        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        saveTimerRef.current = setTimeout(async () => {
          await saveStudyState(next, userId);
          setSaveStatus((s) => (s === 'synced' ? 'synced' : 'saved'));
        }, 250);

        if (user) {
          if (cloudTimerRef.current) clearTimeout(cloudTimerRef.current);
          cloudTimerRef.current = setTimeout(async () => {
            const ok = await saveCloudStudyState(next);
            setSaveStatus(ok ? 'synced' : 'error');
          }, 900);
        }

        return next;
      });
    },
    [user, userId]
  );

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      if (cloudTimerRef.current) clearTimeout(cloudTimerRef.current);
    };
  }, []);

  // Derived study stats (streak with freeze/rest days, heatmap, weekly goals, due flashcards, badges)
  const stats = useMemo(() => {
    if (!state) return null;
    const base = computeStudyStats({
      sessions: state.studySessions,
      topics: state.topics,
      thresholdMinutes: state.settings.streakThresholdMinutes,
      timeZone: state.settings.timezone,
    });
    const enhanced = computeEnhancedStreak({
      sessions: state.studySessions,
      thresholdMinutes: state.settings.streakThresholdMinutes,
      timeZone: state.settings.timezone,
      freezeEnabled: state.settings.freezeEnabled ?? true,
      freezesPerWeek: state.settings.freezesPerWeek ?? 1,
      restWeekdays: state.settings.restWeekdays || [0],
      manualFreezeDays: state.manualFreezeDays || [],
    });
    const merged = {
      ...base,
      currentStreak: enhanced.currentStreak,
      longestStreak: Math.max(base.longestStreak, enhanced.currentStreak),
      freezeUsedDays: enhanced.freezeUsedDays,
      freezeAppliedRecently: enhanced.freezeAppliedRecently,
    };
    const weekly = computeWeeklyGoalProgress({
      sessions: state.studySessions,
      topics: state.topics,
      reviews: state.reviews || [],
      goals: state.weeklyGoals,
      timeZone: state.settings.timezone,
    });
    const dueCardsCount = getDueCards(state.flashcards || []).length;
    const badges = evaluateBadges(state, merged);
    const levelInfo = computeLevelFromActivity(badges, merged, (state.reviews || []).length);
    return { ...merged, weekly, dueCardsCount, badges, levelInfo };
  }, [state]);

  // Persist first-seen unlock timestamps for newly earned badges
  useEffect(() => {
    if (!hydrated || !state || !stats?.badges) return;
    const currentMap = state.badgeUnlockDates || {};
    const missing = stats.badges.filter((b) => b.unlocked && !currentMap[b.id]);
    if (missing.length === 0) return;

    const nowIso = new Date().toISOString();
    const patch = {};
    for (const b of missing) patch[b.id] = nowIso;
    updateState((prev) => ({
      ...prev,
      badgeUnlockDates: { ...(prev.badgeUnlockDates || {}), ...patch },
    }));
  }, [hydrated, state, stats, updateState]);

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
      let snapshot = null;
      updateState((prev) => {
        snapshot = {
          course: prev.courses.find((c) => c.id === id) || null,
          topics: prev.topics.filter((t) => t.courseId === id),
          playlists: prev.playlists.filter((p) => p.courseId === id),
        };
        return {
          ...prev,
          courses: prev.courses.filter((c) => c.id !== id),
          topics: prev.topics.filter((t) => t.courseId !== id),
          playlists: prev.playlists.filter((p) => p.courseId !== id),
        };
      });
      return snapshot;
    },
    [updateState]
  );

  const restoreCourse = useCallback(
    (snapshot) => {
      if (!snapshot?.course) return;
      updateState((prev) => ({
        ...prev,
        courses: [...prev.courses, snapshot.course],
        topics: [...prev.topics, ...(snapshot.topics || [])],
        playlists: [...prev.playlists, ...(snapshot.playlists || [])],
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

  // ── v2 Helpers: Video Notes, Doubts, Flashcards, Goals, Tools ─────────────
  const addVideoNote = useCallback(
    ({ topicId, videoId, seconds, text }) => {
      const created = {
        id: generateId('vn'),
        topicId,
        videoId: videoId || '',
        seconds: Math.max(0, Math.floor(seconds || 0)),
        text: text.trim(),
        createdAt: new Date().toISOString(),
      };
      updateState((prev) => ({ ...prev, videoNotes: [...(prev.videoNotes || []), created] }));
      return created;
    },
    [updateState]
  );

  const deleteVideoNote = useCallback(
    (id) => {
      updateState((prev) => ({
        ...prev,
        videoNotes: (prev.videoNotes || []).filter((n) => n.id !== id),
      }));
    },
    [updateState]
  );

  const addDoubt = useCallback(
    ({ courseId, topicId, videoId, seconds, text }) => {
      const created = {
        id: generateId('doubt'),
        courseId,
        topicId,
        videoId: videoId || '',
        seconds: Math.max(0, Math.floor(seconds || 0)),
        text: text.trim(),
        resolved: false,
        createdAt: new Date().toISOString(),
      };
      updateState((prev) => ({ ...prev, doubts: [created, ...(prev.doubts || [])] }));
      return created;
    },
    [updateState]
  );

  const toggleDoubtResolved = useCallback(
    (id) => {
      updateState((prev) => ({
        ...prev,
        doubts: (prev.doubts || []).map((d) =>
          d.id === id ? { ...d, resolved: !d.resolved } : d
        ),
      }));
    },
    [updateState]
  );

  const deleteDoubt = useCallback(
    (id) => {
      updateState((prev) => ({
        ...prev,
        doubts: (prev.doubts || []).filter((d) => d.id !== id),
      }));
    },
    [updateState]
  );

  const addFlashcard = useCallback(
    ({ front, back, courseId = '', topicId = '', tags = [] }) => {
      const now = new Date().toISOString();
      const created = {
        id: generateId('fc'),
        front: front.trim(),
        back: back.trim(),
        courseId,
        topicId,
        tags: Array.isArray(tags) ? tags : [],
        ease: 2.5,
        intervalDays: 0,
        repetitions: 0,
        dueAt: now,
        createdAt: now,
      };
      updateState((prev) => ({ ...prev, flashcards: [created, ...(prev.flashcards || [])] }));
      return created;
    },
    [updateState]
  );

  const updateFlashcard = useCallback(
    (id, patch) => {
      updateState((prev) => ({
        ...prev,
        flashcards: (prev.flashcards || []).map((c) =>
          c.id === id ? { ...c, ...patch } : c
        ),
      }));
    },
    [updateState]
  );

  const deleteFlashcard = useCallback(
    (id) => {
      let deletedSnapshot = null;
      updateState((prev) => {
        deletedSnapshot = (prev.flashcards || []).find((c) => c.id === id) || null;
        return {
          ...prev,
          flashcards: (prev.flashcards || []).filter((c) => c.id !== id),
        };
      });
      return deletedSnapshot;
    },
    [updateState]
  );

  const restoreFlashcard = useCallback(
    (card) => {
      if (!card) return;
      updateState((prev) => ({
        ...prev,
        flashcards: [card, ...(prev.flashcards || [])],
      }));
    },
    [updateState]
  );

  const resetFlashcardSchedule = useCallback(
    (id) => {
      const now = new Date().toISOString();
      updateState((prev) => ({
        ...prev,
        flashcards: (prev.flashcards || []).map((c) =>
          c.id === id
            ? { ...c, ease: 2.5, intervalDays: 0, repetitions: 0, dueAt: now }
            : c
        ),
      }));
    },
    [updateState]
  );

  const reviewFlashcard = useCallback(
    (cardId, rating) => {
      updateState((prev) => {
        const now = new Date();
        const dateKey = getLocalDateKey(now, prev.settings.timezone);
        const nextCards = (prev.flashcards || []).map((c) => {
          if (c.id !== cardId) return c;
          return { ...c, ...scheduleSM2(c, rating, now) };
        });
        const review = {
          id: generateId('rev'),
          cardId,
          rating,
          date: dateKey,
          reviewedAt: now.toISOString(),
        };
        return {
          ...prev,
          flashcards: nextCards,
          reviews: [...(prev.reviews || []), review],
          studySessions: [
            ...prev.studySessions,
            {
              id: generateId('sess'),
              date: dateKey,
              minutes: 1,
              topicId: null,
              kind: 'review',
              createdAt: now.toISOString(),
            },
          ],
        };
      });
    },
    [updateState]
  );

  const updateWeeklyGoals = useCallback(
    (patch) => {
      updateState((prev) => ({
        ...prev,
        weeklyGoals: { ...(prev.weeklyGoals || {}), ...patch },
      }));
    },
    [updateState]
  );

  const setDailyIntention = useCallback(
    (dateKey, text) => {
      updateState((prev) => ({
        ...prev,
        dailyIntentions: { ...(prev.dailyIntentions || {}), [dateKey]: text },
      }));
    },
    [updateState]
  );

  const setDailyReflection = useCallback(
    (dateKey, { text, mood }) => {
      updateState((prev) => ({
        ...prev,
        dailyReflections: {
          ...(prev.dailyReflections || {}),
          [dateKey]: { text, mood, updatedAt: new Date().toISOString() },
        },
      }));
    },
    [updateState]
  );

  const addSnippet = useCallback(
    (snippet) => {
      const created = {
        id: generateId('snip'),
        title: snippet.title.trim(),
        language: snippet.language || 'javascript',
        code: snippet.code,
        tags: snippet.tags || [],
        createdAt: new Date().toISOString(),
      };
      updateState((prev) => ({ ...prev, snippets: [created, ...(prev.snippets || [])] }));
      return created;
    },
    [updateState]
  );

  const deleteSnippet = useCallback(
    (id) => {
      updateState((prev) => ({ ...prev, snippets: (prev.snippets || []).filter((s) => s.id !== id) }));
    },
    [updateState]
  );

  const addResource = useCallback(
    (res) => {
      const created = {
        id: generateId('res'),
        courseId: res.courseId || '',
        title: res.title.trim(),
        url: res.url.trim(),
        tags: res.tags || [],
        createdAt: new Date().toISOString(),
      };
      updateState((prev) => ({ ...prev, resources: [created, ...(prev.resources || [])] }));
      return created;
    },
    [updateState]
  );

  const deleteResource = useCallback(
    (id) => {
      updateState((prev) => ({ ...prev, resources: (prev.resources || []).filter((r) => r.id !== id) }));
    },
    [updateState]
  );

  const addProject = useCallback(
    (proj) => {
      const created = {
        id: generateId('proj'),
        courseId: proj.courseId || '',
        title: proj.title.trim(),
        status: proj.status || 'todo',
        githubUrl: proj.githubUrl || '',
        notes: proj.notes || '',
        checklist: proj.checklist || [],
        createdAt: new Date().toISOString(),
      };
      updateState((prev) => ({ ...prev, projects: [created, ...(prev.projects || [])] }));
      return created;
    },
    [updateState]
  );

  const updateProject = useCallback(
    (id, patch) => {
      updateState((prev) => ({
        ...prev,
        projects: (prev.projects || []).map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }));
    },
    [updateState]
  );

  const deleteProject = useCallback(
    (id) => {
      updateState((prev) => ({ ...prev, projects: (prev.projects || []).filter((p) => p.id !== id) }));
    },
    [updateState]
  );

  const addCountdown = useCallback(
    (cd) => {
      const created = {
        id: generateId('cd'),
        title: cd.title.trim(),
        date: cd.date,
        courseId: cd.courseId || '',
        note: (cd.note || '').trim(),
        createdAt: new Date().toISOString(),
      };
      updateState((prev) => ({ ...prev, countdowns: [...(prev.countdowns || []), created] }));
      return created;
    },
    [updateState]
  );

  const updateCountdown = useCallback(
    (id, patch) => {
      updateState((prev) => ({
        ...prev,
        countdowns: (prev.countdowns || []).map((c) =>
          c.id === id ? { ...c, ...patch } : c
        ),
      }));
    },
    [updateState]
  );

  const deleteCountdown = useCallback(
    (id) => {
      let deletedSnapshot = null;
      updateState((prev) => {
        deletedSnapshot = (prev.countdowns || []).find((c) => c.id === id) || null;
        return {
          ...prev,
          countdowns: (prev.countdowns || []).filter((c) => c.id !== id),
        };
      });
      return deletedSnapshot;
    },
    [updateState]
  );

  const restoreCountdown = useCallback(
    (cd) => {
      if (!cd) return;
      updateState((prev) => ({
        ...prev,
        countdowns: [...(prev.countdowns || []), cd],
      }));
    },
    [updateState]
  );

  const addCapture = useCallback(
    (cap) => {
      const created = {
        id: generateId('cap'),
        kind: cap.kind || 'note',
        content: cap.content.trim(),
        url: cap.url || '',
        done: false,
        createdAt: new Date().toISOString(),
      };
      updateState((prev) => ({ ...prev, captures: [created, ...(prev.captures || [])] }));
      return created;
    },
    [updateState]
  );

  const deleteCapture = useCallback(
    (id) => {
      updateState((prev) => ({ ...prev, captures: (prev.captures || []).filter((c) => c.id !== id) }));
    },
    [updateState]
  );

  const updatePublicShowcase = useCallback(
    (patch) => {
      updateState((prev) => ({
        ...prev,
        publicShowcase: { ...(prev.publicShowcase || {}), ...patch },
      }));
    },
    [updateState]
  );

  const updateProfile = useCallback(
    (patch) => {
      updateState((prev) => ({
        ...prev,
        profile: {
          ...(prev.profile || {}),
          ...patch,
          joinedAt: prev.profile?.joinedAt || new Date().toISOString(),
        },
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
    restoreCourse,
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
    addVideoNote,
    deleteVideoNote,
    addDoubt,
    toggleDoubtResolved,
    deleteDoubt,
    addFlashcard,
    updateFlashcard,
    deleteFlashcard,
    restoreFlashcard,
    resetFlashcardSchedule,
    reviewFlashcard,
    updateWeeklyGoals,
    setDailyIntention,
    setDailyReflection,
    addSnippet,
    deleteSnippet,
    addResource,
    deleteResource,
    addProject,
    updateProject,
    deleteProject,
    addCountdown,
    updateCountdown,
    deleteCountdown,
    restoreCountdown,
    addCapture,
    deleteCapture,
    updatePublicShowcase,
    updateProfile,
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
