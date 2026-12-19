import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Brain,
  CheckCircle2,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  RotateCw,
  Search,
  Shuffle,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import {
  exportFlashcardsToMarkdown,
  getDueCards,
  isCardDue,
  parseFlashcardsFromMarkdown,
  scheduleSM2,
} from '../data/srs';
import { formatShortDate } from '../data/dateUtils';
import { spring } from '../config/motion';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import SegmentedControl from '../components/ui/SegmentedControl';
import Sheet from '../components/ui/Sheet';
import { ProgressRing } from '../components/ui/ProgressRing';
import { TelegramEmoji } from '../components/ui/TelegramEmoji';
import { useToast } from '../components/ui/Toast';

const RATINGS = [
  { value: 1, key: '1', label: 'Again', color: 'var(--red)' },
  { value: 2, key: '2', label: 'Hard', color: 'var(--orange)' },
  { value: 3, key: '3', label: 'Good', color: 'var(--green)' },
  { value: 4, key: '4', label: 'Easy', color: 'var(--blue)' },
];

export function FlashcardsPage() {
  const {
    state,
    stats,
    addFlashcard,
    updateFlashcard,
    deleteFlashcard,
    restoreFlashcard,
    resetFlashcardSchedule,
    reviewFlashcard,
  } = useMyStudy();
  const { showToast } = useToast();

  const [mode, setMode] = useState('review');
  const [selectedDeck, setSelectedDeck] = useState('all');
  const [browseFilter, setBrowseFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Review session state
  const [flipped, setFlipped] = useState(false);
  const [practiceAhead, setPracticeAhead] = useState(false);
  const [practiceQueue, setPracticeQueue] = useState([]);
  const [sessionDone, setSessionDone] = useState([]);
  const [sessionStart] = useState(() => Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);

  // Create / Edit Sheet state
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [tagsDraft, setTagsDraft] = useState('');
  const [courseId, setCourseId] = useState('');
  const [bulkMd, setBulkMd] = useState('');
  const fileRef = useRef(null);

  const allCards = useMemo(() => state?.flashcards || [], [state?.flashcards]);
  const courseMap = useMemo(
    () => new Map((state?.courses || []).map((c) => [c.id, c])),
    [state?.courses]
  );

  // Filtered by selected course deck
  const deckCards = useMemo(() => {
    if (selectedDeck === 'all') return allCards;
    return allCards.filter((c) => c.courseId === selectedDeck);
  }, [allCards, selectedDeck]);

  const dueCards = useMemo(() => getDueCards(deckCards), [deckCards]);

  // Active review queue (either due today or practice-ahead cram queue)
  const activeQueue = practiceAhead
    ? practiceQueue.map((id) => allCards.find((c) => c.id === id)).filter(Boolean)
    : dueCards;
  const currentCard = activeQueue[0] || null;

  // Live session timer
  useEffect(() => {
    if (mode !== 'review' || !currentCard) return;
    const t = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - sessionStart) / 1000));
    }, 1000);
    return () => clearInterval(t);
  }, [mode, currentCard, sessionStart]);

  const handleRate = (rating) => {
    if (!currentCard) return;
    if (!practiceAhead) {
      reviewFlashcard(currentCard.id, rating);
    } else {
      // In practice-ahead mode, still log review & pop card from local queue
      reviewFlashcard(currentCard.id, rating);
      setPracticeQueue((prev) => prev.slice(1));
    }
    setSessionDone((prev) => [...prev, { id: currentCard.id, rating }]);
    setFlipped(false);
  };

  // Keyboard-first review flow: Space to flip, 1-4 to rate
  useEffect(() => {
    if (mode !== 'review' || !currentCard) return;
    const onKey = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handleRate(Number(e.key));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Browse list filtering
  const filteredBrowseCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return deckCards.filter((c) => {
      const due = isCardDue(c);
      const mastered = (c.intervalDays || 0) >= 14;
      if (browseFilter === 'due' && !due) return false;
      if (browseFilter === 'mastered' && !mastered) return false;
      if (browseFilter === 'learning' && (due || mastered)) return false;
      if (q) {
        const hay = `${c.front} ${c.back} ${(c.tags || []).join(' ')}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [deckCards, browseFilter, searchQuery]);

  if (!state || !stats) return null;

  // Live overview stats
  const totalDue = getDueCards(allCards).length;
  const masteredCount = allCards.filter((c) => (c.intervalDays || 0) >= 14).length;
  const totalReviews = (state.reviews || []).length;
  const retainedReviews = (state.reviews || []).filter((r) => r.rating >= 3).length;
  const retentionRate = totalReviews ? Math.round((retainedReviews / totalReviews) * 100) : 0;
  const weeklyCardGoal = state.weeklyGoals?.cards || 50;
  const weeklyCardsPct = Math.min(
    100,
    Math.round(((stats.weekly?.cardsReviewed || 0) / Math.max(1, weeklyCardGoal)) * 100)
  );

  const openCreate = () => {
    setEditingId(null);
    setFront('');
    setBack('');
    setTagsDraft('');
    setCourseId(selectedDeck !== 'all' ? selectedDeck : state.courses[0]?.id || '');
    setSheetOpen(true);
  };

  const openEdit = (card) => {
    setEditingId(card.id);
    setFront(card.front || '');
    setBack(card.back || '');
    setTagsDraft((card.tags || []).join(', '));
    setCourseId(card.courseId || '');
    setSheetOpen(true);
  };

  const handleSaveCard = (e) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    const tags = tagsDraft
      .split(',')
      .map((t) => t.trim().toLowerCase().replace(/^#/, ''))
      .filter(Boolean);

    if (editingId) {
      updateFlashcard(editingId, {
        front: front.trim(),
        back: back.trim(),
        courseId,
        tags,
      });
      showToast({ type: 'success', message: 'Flashcard updated' });
    } else {
      addFlashcard({ front, back, courseId, tags });
      showToast({ type: 'success', message: 'Flashcard created' });
    }
    setSheetOpen(false);
  };

  const handleDeleteCard = (card) => {
    const snap = deleteFlashcard(card.id);
    showToast({
      type: 'info',
      message: 'Flashcard deleted',
      actionLabel: 'Undo',
      onAction: () => restoreFlashcard(snap),
      duration: 5000,
    });
  };

  const handleImportMarkdown = (text = bulkMd) => {
    const parsed = parseFlashcardsFromMarkdown(text);
    if (!parsed.length) {
      showToast({ type: 'error', message: 'No "Q:: ... A:: ..." pairs found.' });
      return;
    }
    parsed.forEach((p) =>
      addFlashcard({ front: p.front, back: p.back, courseId })
    );
    setBulkMd('');
    setSheetOpen(false);
    showToast({ type: 'success', message: `Imported ${parsed.length} flashcards!` });
  };

  const handleScanNotes = () => {
    const existingFronts = new Set(allCards.map((c) => c.front.trim().toLowerCase()));
    let added = 0;

    for (const topic of state.topics || []) {
      const found = parseFlashcardsFromMarkdown(topic.notesMarkdown || '');
      for (const pair of found) {
        if (!existingFronts.has(pair.front.toLowerCase())) {
          addFlashcard({
            front: pair.front,
            back: pair.back,
            courseId: topic.courseId,
            topicId: topic.id,
            tags: topic.tags || [],
          });
          existingFronts.add(pair.front.toLowerCase());
          added++;
        }
      }
    }

    for (const note of state.notes || []) {
      const found = parseFlashcardsFromMarkdown(note.markdown || '');
      for (const pair of found) {
        if (!existingFronts.has(pair.front.toLowerCase())) {
          addFlashcard({ front: pair.front, back: pair.back, tags: note.tags || [] });
          existingFronts.add(pair.front.toLowerCase());
          added++;
        }
      }
    }

    if (added > 0) {
      showToast({ type: 'success', message: `Created ${added} new flashcards from your notes!` });
    } else {
      showToast({
        type: 'info',
        message: 'No new "Q:: ... A:: ..." pairs found in your notes.',
      });
    }
  };

  const handleFileImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    handleImportMarkdown(text);
    e.target.value = '';
  };

  const handleExportMd = () => {
    const md = exportFlashcardsToMarkdown(allCards);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mystudy-flashcards-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast({ type: 'success', message: 'Exported flashcards to Markdown!' });
  };

  const startPracticeAhead = (shuffle = false) => {
    if (!deckCards.length) return;
    const ids = deckCards.map((c) => c.id);
    if (shuffle) {
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
    }
    setPracticeQueue(ids);
    setSessionDone([]);
    setPracticeAhead(true);
    setFlipped(false);
    setMode('review');
  };

  // Session summary metrics
  const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
  for (const s of sessionDone) ratingCounts[s.rating] = (ratingCounts[s.rating] || 0) + 1;
  const goodCount = ratingCounts[3] + ratingCounts[4];
  const accuracy = sessionDone.length ? Math.round((goodCount / sessionDone.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight leading-tight">Flashcards</h1>
          <p className="text-[15px] mt-1" style={{ color: 'var(--text-secondary)' }}>
            SM-2 spaced repetition · {totalDue} due today · {allCards.length} total cards
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleScanNotes}>
            <Sparkles size={14} /> Scan Notes
          </Button>
          <Button variant="secondary" size="sm" onClick={handleExportMd}>
            <Download size={14} /> Export .md
          </Button>
          <Button size="sm" onClick={openCreate}>
            <Plus size={16} /> New Card
          </Button>
        </div>
      </div>

      {/* Hero Stats Bar with Weekly Review Ring */}
      <Card className="p-5 sm:p-6 grid grid-cols-2 lg:grid-cols-5 gap-5 items-center">
        <div className="col-span-2 lg:col-span-2 flex items-center gap-4">
          <ProgressRing
            progress={weeklyCardsPct}
            size={68}
            strokeWidth={6}
            color="var(--blue)"
          >
            <span className="text-[13px] font-bold">{weeklyCardsPct}%</span>
          </ProgressRing>
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
              Weekly Goal
            </p>
            <p className="text-[20px] font-bold ms-tabular leading-snug">
              {stats.weekly?.cardsReviewed || 0} / {weeklyCardGoal} reviews
            </p>
          </div>
        </div>

        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
            Due Today
          </p>
          <p className="text-[26px] font-bold ms-tabular" style={{ color: 'var(--blue)' }}>
            {totalDue}
          </p>
        </div>

        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
            Mastered
          </p>
          <p className="text-[26px] font-bold ms-tabular" style={{ color: 'var(--green)' }}>
            {masteredCount}
          </p>
        </div>

        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
            Retention
          </p>
          <p className="text-[26px] font-bold ms-tabular" style={{ color: 'var(--orange)' }}>
            {totalReviews ? `${retentionRate}%` : '—'}
          </p>
        </div>
      </Card>

      {/* Mode Switch + Deck Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SegmentedControl
          layoutId="ms-flashcards-mode"
          size="sm"
          value={mode}
          onChange={(val) => {
            setMode(val);
            setFlipped(false);
          }}
          options={[
            { value: 'review', label: `Review (${activeQueue.length})` },
            { value: 'browse', label: `All Cards (${deckCards.length})` },
          ]}
          ariaLabel="Flashcard view mode"
        />

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedDeck('all');
              setPracticeAhead(false);
              setFlipped(false);
            }}
            className="px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer transition-colors"
            style={{
              background: selectedDeck === 'all' ? 'var(--text)' : 'var(--fill)',
              color: selectedDeck === 'all' ? 'var(--bg-elevated)' : 'var(--text-secondary)',
            }}
          >
            All Decks ({totalDue})
          </button>

          {state.courses.map((c) => {
            const count = getDueCards(allCards.filter((card) => card.courseId === c.id)).length;
            const active = selectedDeck === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedDeck(c.id);
                  setPracticeAhead(false);
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer transition-colors"
                style={{
                  background: active ? c.color : 'var(--fill)',
                  color: active ? '#fff' : 'var(--text-secondary)',
                }}
              >
                <TelegramEmoji char={c.emoji} size={15} animated={false} interactive={false} />
                <span>{c.title.split(' ')[0]} ({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Review Mode ──────────────────────────────────────────────────── */}
      {mode === 'review' ? (
        currentCard ? (
          <div className="max-w-2xl mx-auto space-y-5">
            {/* Session progress bar + quick Edit & Shuffle actions */}
            <div className="flex items-center justify-between gap-2 text-[12px] ms-tabular px-1" style={{ color: 'var(--text-secondary)' }}>
              <span>
                {practiceAhead ? 'Practice Ahead · ' : ''}
                {activeQueue.length} remaining · {sessionDone.length} reviewed
              </span>
              <div className="flex items-center gap-2">
                <span>{elapsedSec}s</span>
                <button
                  type="button"
                  onClick={() => openEdit(currentCard)}
                  title="Edit this flashcard"
                  aria-label="Edit current flashcard"
                  className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[var(--fill)] cursor-pointer"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <Pencil size={13} />
                </button>
                {deckCards.length > 1 && (
                  <button
                    type="button"
                    onClick={() => startPracticeAhead(true)}
                    title="Shuffle deck"
                    aria-label="Shuffle flashcards"
                    className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[var(--fill)] cursor-pointer"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <Shuffle size={13} />
                  </button>
                )}
              </div>
            </div>

            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--fill)' }}>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{
                  scaleX:
                    sessionDone.length + activeQueue.length > 0
                      ? sessionDone.length / (sessionDone.length + activeQueue.length)
                      : 0,
                }}
                style={{ transformOrigin: 'left', background: 'var(--blue)' }}
                className="h-full w-full rounded-full"
              />
            </div>

            {/* 3D Spring Flip Card */}
            <div style={{ perspective: 1200 }}>
              <motion.button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={spring.sheet}
                className="relative w-full min-h-[300px] rounded-[28px] p-8 text-center cursor-pointer flex items-center justify-center"
                style={{
                  background: 'var(--bg-elevated)',
                  boxShadow: 'var(--shadow-lg)',
                  transformStyle: 'preserve-3d',
                }}
              >
                <div
                  className="absolute inset-0 p-8 flex flex-col items-center justify-center gap-4"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span
                      className="text-[11px] font-semibold uppercase tracking-widest px-3 py-1 rounded-full"
                      style={{ background: 'var(--fill)', color: 'var(--blue)' }}
                    >
                      Question · Space to flip
                    </span>
                    {currentCard.courseId && courseMap.get(currentCard.courseId) && (
                      <span
                        className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full"
                        style={{
                          background: `color-mix(in srgb, ${courseMap.get(currentCard.courseId).color} 14%, transparent)`,
                          color: courseMap.get(currentCard.courseId).color,
                        }}
                      >
                        <TelegramEmoji char={courseMap.get(currentCard.courseId).emoji} size={14} animated={false} interactive={false} />
                        <span>{courseMap.get(currentCard.courseId).title}</span>
                      </span>
                    )}
                  </div>

                  <p className="text-[22px] sm:text-[26px] font-semibold leading-snug max-w-lg" style={{ color: 'var(--text)' }}>
                    {currentCard.front}
                  </p>

                  {currentCard.tags?.length > 0 && (
                    <p className="text-[12px]" style={{ color: 'var(--text-tertiary)' }}>
                      {currentCard.tags.map((t) => `#${t}`).join('  ')}
                    </p>
                  )}
                </div>

                <div
                  className="absolute inset-0 p-8 flex flex-col items-center justify-center gap-4"
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                >
                  <span
                    className="text-[11px] font-semibold uppercase tracking-widest px-3 py-1 rounded-full"
                    style={{ background: 'rgba(52, 199, 89, 0.14)', color: 'var(--green)' }}
                  >
                    Answer · Rate 1–4
                  </span>
                  <p className="text-[17px] sm:text-[20px] leading-relaxed max-w-lg" style={{ color: 'var(--text)' }}>
                    {currentCard.back}
                  </p>
                  <p className="text-[11px] ms-tabular pt-1" style={{ color: 'var(--text-tertiary)' }}>
                    SM-2 · Rep {currentCard.repetitions || 0} · Interval {currentCard.intervalDays || 0}d · Ease {Number(currentCard.ease || 2.5).toFixed(2)}
                  </p>
                </div>
              </motion.button>
            </div>

            {/* Rating Buttons with Live Next-Interval Preview */}
            {flipped ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {RATINGS.map((r) => {
                  const preview = scheduleSM2(currentCard, r.value);
                  return (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => handleRate(r.value)}
                      className="rounded-[18px] py-3.5 px-3 font-semibold text-[14px] flex flex-col items-center gap-1 cursor-pointer transition-transform active:scale-95"
                      style={{
                        background: `color-mix(in srgb, ${r.color} 15%, var(--bg-elevated))`,
                        color: r.color,
                        boxShadow: 'var(--shadow-sm)',
                      }}
                    >
                      <span>{r.label}</span>
                      <span className="text-[11px] opacity-80 ms-tabular">
                        {preview.intervalDays}d · [{r.key}]
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex justify-center">
                <Button onClick={() => setFlipped(true)}>
                  <RotateCw size={15} /> Show Answer (Space)
                </Button>
              </div>
            )}
          </div>
        ) : (
          <Card className="p-10 sm:p-12 text-center max-w-lg mx-auto space-y-5">
            <CheckCircle2 size={46} className="mx-auto" style={{ color: 'var(--green)' }} />
            <div>
              <h2 className="text-[26px] font-bold">
                {sessionDone.length > 0 ? 'Session Complete!' : 'All caught up!'}
              </h2>
              <p className="text-[14px] mt-1" style={{ color: 'var(--text-secondary)' }}>
                {sessionDone.length > 0
                  ? `You reviewed ${sessionDone.length} card${sessionDone.length === 1 ? '' : 's'} in ${elapsedSec}s and earned +${sessionDone.length * 5} XP.`
                  : 'No cards are due right now in this deck.'}
              </p>
            </div>

            {sessionDone.length > 0 && (
              <div className="grid grid-cols-4 gap-2 pt-2">
                {RATINGS.map((r) => (
                  <div
                    key={r.value}
                    className="rounded-[14px] p-2.5"
                    style={{ background: 'var(--fill)' }}
                  >
                    <p className="text-[18px] font-bold ms-tabular" style={{ color: r.color }}>
                      {ratingCounts[r.value]}
                    </p>
                    <p className="text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
                      {r.label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {sessionDone.length > 0 && (
              <p className="text-[14px] font-semibold ms-tabular" style={{ color: 'var(--green)' }}>
                Accuracy: {accuracy}%
              </p>
            )}

            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {deckCards.length > 0 && (
                <>
                  <Button variant="secondary" onClick={() => startPracticeAhead(false)}>
                    <RotateCw size={15} /> Practice Ahead
                  </Button>
                  <Button variant="secondary" onClick={() => startPracticeAhead(true)}>
                    <Shuffle size={15} /> Shuffle
                  </Button>
                </>
              )}
              <Button onClick={openCreate}>
                <Plus size={15} /> Add Flashcard
              </Button>
            </div>
          </Card>
        )
      ) : (
        /* ── Browse & Manage Mode ─────────────────────────────────────────── */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-tertiary)' }}
              />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search question, answer, or tag…"
                className="ms-input pl-10"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'due', label: 'Due' },
                { id: 'learning', label: 'Learning' },
                { id: 'mastered', label: 'Mastered' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setBrowseFilter(f.id)}
                  className="px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer"
                  style={{
                    background: browseFilter === f.id ? 'var(--blue)' : 'var(--fill)',
                    color: browseFilter === f.id ? '#fff' : 'var(--text-secondary)',
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredBrowseCards.length === 0 ? (
            <Card className="p-10 text-center space-y-3">
              <Brain size={28} className="mx-auto" style={{ color: 'var(--text-tertiary)' }} />
              <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                No matching flashcards found.
              </p>
              <Button size="sm" onClick={openCreate}>
                <Plus size={14} /> Create Card
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredBrowseCards.map((card) => {
                const course = courseMap.get(card.courseId);
                const due = isCardDue(card);
                const mastered = (card.intervalDays || 0) >= 14;
                return (
                  <Card key={card.id} className="p-5 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                          style={{
                            background: mastered
                              ? 'rgba(52,199,89,0.14)'
                              : due
                                ? 'rgba(0,113,227,0.14)'
                                : 'var(--fill)',
                            color: mastered
                              ? 'var(--green)'
                              : due
                                ? 'var(--blue)'
                                : 'var(--text-secondary)',
                          }}
                        >
                          {mastered ? 'Mastered' : due ? 'Due Today' : `Due ${formatShortDate(card.dueAt?.slice(0, 10))}`}
                        </span>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            title="Reset schedule to review now"
                            aria-label="Reset card schedule"
                            onClick={() => {
                              resetFlashcardSchedule(card.id);
                              showToast({ type: 'info', message: 'Card moved back to Due Today' });
                            }}
                            className="p-1.5 rounded-full hover:bg-[var(--fill)] cursor-pointer opacity-60 hover:opacity-100"
                          >
                            <RotateCcw size={13} />
                          </button>
                          <button
                            type="button"
                            aria-label="Edit flashcard"
                            onClick={() => openEdit(card)}
                            className="p-1.5 rounded-full hover:bg-[var(--fill)] cursor-pointer opacity-60 hover:opacity-100"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete flashcard"
                            onClick={() => handleDeleteCard(card)}
                            className="p-1.5 rounded-full hover:bg-[var(--fill)] cursor-pointer opacity-60 hover:opacity-100"
                            style={{ color: 'var(--red)' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      <p className="text-[15px] font-semibold leading-snug">{card.front}</p>
                      <p className="text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {card.back}
                      </p>
                    </div>

                    <div
                      className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-2 ms-tabular"
                      style={{ borderTop: '1px solid var(--separator)', color: 'var(--text-tertiary)' }}
                    >
                      <span>
                        Interval: {card.intervalDays || 0}d · Ease: {card.ease || 2.5} · Reps: {card.repetitions || 0}
                      </span>
                      <span>
                        {course ? `${course.emoji} ${course.title}` : ''}
                      </span>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Create / Edit / Bulk Import Sheet */}
      <Sheet
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editingId ? 'Edit Flashcard' : 'Add Flashcards'}
        subtitle={
          editingId
            ? 'Update question, answer, deck, or tags.'
            : 'Create one card, paste Q:: A:: Markdown, or upload a .md file.'
        }
      >
        <div className="space-y-6">
          <form onSubmit={handleSaveCard} className="space-y-3">
            <input
              required
              autoFocus
              value={front}
              onChange={(e) => setFront(e.target.value)}
              placeholder="Front (Question)"
              className="ms-input"
            />
            <textarea
              required
              rows={3}
              value={back}
              onChange={(e) => setBack(e.target.value)}
              placeholder="Back (Answer)"
              className="ms-input"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="ms-input"
              >
                <option value="">General Deck</option>
                {state.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.title}
                  </option>
                ))}
              </select>
              <input
                value={tagsDraft}
                onChange={(e) => setTagsDraft(e.target.value)}
                placeholder="Tags (comma-separated)"
                className="ms-input"
              />
            </div>
            <Button type="submit" className="w-full">
              {editingId ? 'Save Changes' : 'Create Flashcard'}
            </Button>
          </form>

          {!editingId && (
            <div className="pt-4 space-y-3" style={{ borderTop: '1px solid var(--separator)' }}>
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-semibold flex items-center gap-1.5">
                  <Upload size={14} /> Bulk Import (Q:: A:: Syntax)
                </p>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".md,.txt,text/markdown,text/plain"
                  onChange={handleFileImport}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="text-[12px] font-semibold cursor-pointer"
                  style={{ color: 'var(--blue)' }}
                >
                  Upload .md file
                </button>
              </div>
              <textarea
                rows={4}
                value={bulkMd}
                onChange={(e) => setBulkMd(e.target.value)}
                placeholder={'Q:: What is HTTP/3 based on?\nA:: QUIC over UDP'}
                className="ms-input font-mono text-[13px]"
              />
              <Button variant="secondary" onClick={() => handleImportMarkdown()} className="w-full">
                Import Cards
              </Button>
            </div>
          )}
        </div>
      </Sheet>
    </div>
  );
}

export default FlashcardsPage;
