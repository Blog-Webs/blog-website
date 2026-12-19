import { useRef, useState } from 'react';
import { Download, RefreshCw, Trash2, Upload } from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { WALLPAPER_CATEGORIES } from '../data/wallpaperProviders';
import {
  exportAllToMarkdown,
  exportCalendarToIcs,
  exportSessionsToCsv,
} from '../data/exports';
import {
  exportStateAsJson,
  isSupabaseConfigured,
  parseImportedJson,
} from '../data/repository';
import { ListGroup, ListRow } from '../components/ui/ListGroup';
import SegmentedControl from '../components/ui/SegmentedControl';
import Toggle from '../components/ui/Toggle';
import Button from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';

export function SettingsPage() {
  const {
    state,
    updateSettings,
    updateWeeklyGoals,
    updatePublicShowcase,
    replaceAllState,
    resetToStarterData,
  } = useMyStudy();
  const { showToast } = useToast();
  const fileRef = useRef(null);
  const [quoteText, setQuoteText] = useState('');
  const [quoteAuthor, setQuoteAuthor] = useState('');

  if (!state) return null;

  const wp = {
    enabled: true,
    category: 'mixed',
    provider: 'unsplash',
    dim: 0.44,
    blur: 0,
    mode: 'daily',
    skipOffset: 0,
    favourites: [],
    ...(state.settings.wallpaper || {}),
  };
  const customQuotes = state.settings.customQuotes || [];
  const favQuotes = state.settings.favouriteQuotes || [];

  const updateWp = (patch) => updateSettings({ wallpaper: { ...wp, ...patch } });

  const handleAddCustomQuote = (e) => {
    e.preventDefault();
    const text = quoteText.trim();
    if (!text) return;
    const item = {
      id: `custom-${Date.now()}`,
      text: text.slice(0, 160),
      author: quoteAuthor.trim() || 'Unknown',
    };
    updateSettings({ customQuotes: [item, ...customQuotes] });
    setQuoteText('');
    setQuoteAuthor('');
    showToast({ type: 'success', message: 'Custom quote added to daily rotation!' });
  };

  const supabaseReady = isSupabaseConfigured();

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const next = parseImportedJson(text);
      await replaceAllState(next);
      showToast({ type: 'success', message: 'Backup restored successfully!' });
    } catch (err) {
      showToast({ type: 'error', message: err.message });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-7 max-w-3xl">
      <div>
        <h1 className="text-[34px] font-bold tracking-tight">Settings</h1>
        <p className="text-[15px] mt-1" style={{ color: 'var(--text-secondary)' }}>
          Customize your daily study goals, streak rules, theme, and offline backups.
        </p>
      </div>

      <ListGroup
        title="Appearance"
        footer="Follows your system appearance automatically when set to System."
      >
        <ListRow
          title="Theme"
          subtitle="Light, Dark, or match system"
          right={
            <SegmentedControl
              layoutId="ms-settings-theme"
              size="sm"
              value={state.settings.theme}
              onChange={(theme) => updateSettings({ theme })}
              options={[
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
                { value: 'system', label: 'System' },
              ]}
            />
          }
        />
        <ListRow
          title="Christmas Festival Theme"
          subtitle="Warm cranberry, pine & gold accents with gentle fairy lights"
          isLast
          right={
            <Toggle
              checked={state.settings.christmasTheme !== false}
              onChange={(christmasTheme) => updateSettings({ christmasTheme })}
              ariaLabel="Toggle Christmas festival theme"
            />
          }
        />
      </ListGroup>

      <ListGroup
        title="Daily Wallpaper & Quotes"
        footer="Uses Unsplash/Pexels via /api/wallpaper proxy when configured, otherwise bundled offline aurora horizons. Press Shift+F on Today for Clean view."
      >
        <ListRow
          title="Enable Daily Wallpaper"
          subtitle="Full-bleed calm background behind the Today dashboard"
          right={
            <Toggle
              checked={wp.enabled}
              onChange={(enabled) => updateWp({ enabled })}
              ariaLabel="Enable daily wallpaper"
            />
          }
        />
        <ListRow
          title="Light Ambient Snowfall"
          subtitle="Very slow, subtle snow drift across the Today dashboard"
          right={
            <Toggle
              checked={state.settings.snowfall !== false}
              onChange={(snowfall) => updateSettings({ snowfall })}
              ariaLabel="Enable light ambient snowfall"
            />
          }
        />
        <ListRow
          title="Wallpaper Source"
          subtitle="Falls back automatically to Local offline gradients if offline"
          right={
            <select
              value={wp.provider}
              onChange={(e) => updateWp({ provider: e.target.value })}
              className="ms-input max-w-[160px]"
            >
              <option value="unsplash">Unsplash (API)</option>
              <option value="pexels">Pexels (API)</option>
              <option value="local">Local (Offline)</option>
            </select>
          }
        />
        <ListRow
          title="Category"
          subtitle="Curated subject for daily rotation"
          right={
            <select
              value={wp.category}
              onChange={(e) => updateWp({ category: e.target.value, skipOffset: 0 })}
              className="ms-input max-w-[160px]"
            >
              {WALLPAPER_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          }
        />
        <ListRow
          title="Dim Overlay"
          subtitle={`${Math.round(wp.dim * 100)}% dark scrim for readability`}
          right={
            <input
              type="range"
              min="0.15"
              max="0.8"
              step="0.05"
              value={wp.dim}
              onChange={(e) => updateWp({ dim: Number(e.target.value) })}
              className="w-32"
              aria-label="Wallpaper dim amount"
            />
          }
        />
        <ListRow
          title="Blur Amount"
          subtitle={`${wp.blur}px soft backdrop blur`}
          right={
            <input
              type="range"
              min="0"
              max="20"
              step="1"
              value={wp.blur}
              onChange={(e) => updateWp({ blur: Number(e.target.value) })}
              className="w-32"
              aria-label="Wallpaper blur amount"
            />
          }
        />
        <ListRow
          title="Change Daily"
          subtitle={wp.mode === 'locked' ? 'Keeping current favourite wallpaper' : 'Rotates automatically at local midnight'}
          right={
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => updateWp({ mode: 'daily', skipOffset: (wp.skipOffset || 0) + 1 })}
              >
                <RefreshCw size={13} /> Skip today
              </Button>
            </div>
          }
        />
        <div className="p-4 border-t space-y-3" style={{ borderColor: 'var(--separator)' }}>
          <p className="text-[13px] font-semibold">Add Custom Quote</p>
          <form onSubmit={handleAddCustomQuote} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              value={quoteText}
              onChange={(e) => setQuoteText(e.target.value)}
              placeholder="Write a short quote (max 160 chars)…"
              maxLength={160}
              className="ms-input text-[13px] sm:col-span-2"
            />
            <div className="flex gap-2">
              <input
                value={quoteAuthor}
                onChange={(e) => setQuoteAuthor(e.target.value)}
                placeholder="Author"
                className="ms-input text-[13px]"
              />
              <Button type="submit" size="sm">Add</Button>
            </div>
          </form>
          {customQuotes.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <p className="text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                Custom Quotes ({customQuotes.length})
              </p>
              {customQuotes.map((q) => (
                <div
                  key={q.id}
                  className="flex items-center justify-between gap-2 text-[13px] px-3 py-2 rounded-[10px]"
                  style={{ background: 'var(--fill)' }}
                >
                  <span className="truncate">“{q.text}” — {q.author}</span>
                  <button
                    type="button"
                    aria-label="Delete custom quote"
                    onClick={() =>
                      updateSettings({ customQuotes: customQuotes.filter((x) => x.id !== q.id) })
                    }
                    className="cursor-pointer shrink-0"
                    style={{ color: 'var(--red)' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
          {favQuotes.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <p className="text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                Favourite Quotes ({favQuotes.length})
              </p>
              {favQuotes.slice(0, 6).map((q) => (
                <div
                  key={q.id || q.text}
                  className="flex items-center justify-between gap-2 text-[13px] px-3 py-2 rounded-[10px]"
                  style={{ background: 'var(--fill)' }}
                >
                  <span className="truncate">“{q.text}” — {q.author}</span>
                  <button
                    type="button"
                    aria-label="Remove favourite quote"
                    onClick={() =>
                      updateSettings({
                        favouriteQuotes: favQuotes.filter((x) => x.id !== q.id && x.text !== q.text),
                      })
                    }
                    className="cursor-pointer shrink-0"
                    style={{ color: 'var(--red)' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
          {wp.favourites.length > 0 && (
            <div className="space-y-2 pt-2">
              <p className="text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                Favourite Wallpapers ({wp.favourites.length})
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {wp.favourites.map((fav) => (
                  <div
                    key={fav.id}
                    className="relative rounded-[12px] overflow-hidden h-20 cursor-pointer border"
                    style={{
                      background: fav.gradient || fav.avgColor || '#1b2845',
                      borderColor: wp.lockedWallpaper?.id === fav.id ? 'var(--blue)' : 'var(--separator)',
                    }}
                    onClick={() => {
                      updateWp({ mode: 'locked', lockedWallpaper: fav });
                      showToast({ type: 'success', message: `Locked "${fav.title}" wallpaper` });
                    }}
                  >
                    {fav.url && (
                      <img src={fav.url} alt={fav.title || 'Wallpaper'} className="w-full h-full object-cover" />
                    )}
                    <button
                      type="button"
                      aria-label={`Remove ${fav.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        updateWp({
                          favourites: wp.favourites.filter((f) => f.id !== fav.id),
                          ...(wp.lockedWallpaper?.id === fav.id ? { mode: 'daily', lockedWallpaper: null } : {}),
                        });
                      }}
                      className="absolute top-1 right-1 w-6 h-6 rounded-full flex items-center justify-center cursor-pointer"
                      style={{ background: 'rgba(0,0,0,0.6)', color: '#fff' }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </ListGroup>

      <ListGroup
        title="Study Goals & Streaks"
        footer="A study day counts when you watch at least the streak threshold, complete a lesson, or edit notes."
      >
        <ListRow
          title="Daily Study Goal"
          subtitle="Minutes per day for your blue Activity Ring"
          right={
            <input
              type="number"
              min="5"
              max="600"
              value={state.settings.dailyGoalMinutes}
              onChange={(e) =>
                updateSettings({ dailyGoalMinutes: Math.max(5, Number(e.target.value) || 60) })
              }
              className="ms-input max-w-[96px] text-right ms-tabular"
            />
          }
        />
        <ListRow
          title="Streak Threshold"
          subtitle="Minimum minutes to qualify a study day"
          right={
            <input
              type="number"
              min="1"
              max="180"
              value={state.settings.streakThresholdMinutes}
              onChange={(e) =>
                updateSettings({
                  streakThresholdMinutes: Math.max(1, Number(e.target.value) || 10),
                })
              }
              className="ms-input max-w-[96px] text-right ms-tabular"
            />
          }
        />
        <ListRow
          title="Timezone"
          subtitle="Used to compute local day boundaries"
          right={
            <select
              value={state.settings.timezone}
              onChange={(e) => updateSettings({ timezone: e.target.value })}
              className="ms-input max-w-[180px]"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">America/New_York</option>
              <option value="America/Los_Angeles">America/Los_Angeles</option>
              <option value="Europe/London">Europe/London</option>
            </select>
          }
        />
        <ListRow
          title="Auto-mark lesson done on video end"
          subtitle="Automatically checks off a topic when the YouTube video finishes"
          right={
            <Toggle
              checked={state.settings.autoMarkDoneOnEnd}
              onChange={(val) => updateSettings({ autoMarkDoneOnEnd: val })}
              ariaLabel="Auto-mark lesson done on video end"
            />
          }
        />
        <ListRow
          title="Automatic Streak Freeze (1/week)"
          subtitle="Protects your streak automatically on a single missed day per week"
          right={
            <Toggle
              checked={state.settings.freezeEnabled ?? true}
              onChange={(val) => updateSettings({ freezeEnabled: val })}
              ariaLabel="Enable weekly streak freeze"
            />
          }
        />
        <ListRow
          title="Weekly Minutes Goal"
          subtitle="Target minutes per week for Recap Activity Rings"
          right={
            <input
              type="number"
              min="30"
              max="3000"
              value={state.weeklyGoals?.minutes || 300}
              onChange={(e) =>
                updateWeeklyGoals({ minutes: Math.max(30, Number(e.target.value) || 300) })
              }
              className="ms-input max-w-[96px] text-right ms-tabular"
            />
          }
        />
        <ListRow
          title="Weekly Topics Goal"
          subtitle="Target lessons completed per week"
          right={
            <input
              type="number"
              min="1"
              max="100"
              value={state.weeklyGoals?.topics || 5}
              onChange={(e) =>
                updateWeeklyGoals({ topics: Math.max(1, Number(e.target.value) || 5) })
              }
              className="ms-input max-w-[96px] text-right ms-tabular"
            />
          }
        />
        <ListRow
          title="Weekly Flashcards Goal"
          subtitle="Target card reviews per week"
          isLast
          right={
            <input
              type="number"
              min="5"
              max="1000"
              value={state.weeklyGoals?.cards || 50}
              onChange={(e) =>
                updateWeeklyGoals({ cards: Math.max(5, Number(e.target.value) || 50) })
              }
              className="ms-input max-w-[96px] text-right ms-tabular"
            />
          }
        />
      </ListGroup>

      <ListGroup
        title="Public Showcase (/mystudy/public)"
        footer="Read-only and OFF by default. Never exposes private notes, doubts, or personal data."
      >
        <ListRow
          title="Enable Public Showcase"
          subtitle="Allows viewing whitelisted progress stats at /mystudy/public"
          right={
            <Toggle
              checked={Boolean(state.publicShowcase?.enabled)}
              onChange={(enabled) => updatePublicShowcase({ enabled })}
              ariaLabel="Enable public showcase"
            />
          }
        />
        <ListRow
          title="Show Streak"
          subtitle="Display current study streak publicly"
          right={
            <Toggle
              checked={Boolean(state.publicShowcase?.showStreak)}
              onChange={(showStreak) => updatePublicShowcase({ showStreak })}
              ariaLabel="Show streak"
            />
          }
        />
        <ListRow
          title="Show Courses Progress"
          subtitle="Display course names & completion counts"
          right={
            <Toggle
              checked={Boolean(state.publicShowcase?.showCourses)}
              onChange={(showCourses) => updatePublicShowcase({ showCourses })}
              ariaLabel="Show courses"
            />
          }
        />
        <ListRow
          title="Show Unlocked Badges"
          subtitle="Display earned milestones"
          isLast
          right={
            <Toggle
              checked={Boolean(state.publicShowcase?.showBadges)}
              onChange={(showBadges) => updatePublicShowcase({ showBadges })}
              ariaLabel="Show badges"
            />
          }
        />
      </ListGroup>

      <ListGroup
        title="Exports, Calendar & Backup"
        footer={
          supabaseReady
            ? 'Supabase env variables detected. Run docs/supabase_schema.sql in your Supabase SQL Editor.'
            : 'Offline-first mode active (IndexedDB + localStorage). Export JSON regularly for cross-device backup.'
        }
      >
        <ListRow
          title="Export Study Sessions (CSV)"
          subtitle="Open in Excel, Power BI, or Python pandas"
          right={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                exportSessionsToCsv(state.studySessions, state.topics, state.courses);
                showToast({ type: 'success', message: 'CSV exported!' });
              }}
            >
              <Download size={14} /> CSV
            </Button>
          }
        />
        <ListRow
          title="Export Calendar (.ics)"
          subtitle="Import reminders, countdowns, and sessions into any calendar"
          right={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                exportCalendarToIcs({
                  sessions: state.studySessions,
                  reminders: state.reminders,
                  countdowns: state.countdowns,
                });
                showToast({ type: 'success', message: '.ics calendar exported!' });
              }}
            >
              <Download size={14} /> .ics
            </Button>
          }
        />
        <ListRow
          title="Export All Notes (Markdown)"
          subtitle="Download courses, lessons, and standalone notes as .md"
          right={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                exportAllToMarkdown(state);
                showToast({ type: 'success', message: 'Markdown exported!' });
              }}
            >
              <Download size={14} /> .md
            </Button>
          }
        />
        <ListRow
          title="Export Backup (JSON)"
          subtitle="Download all courses, lessons, notes, streaks, and reminders"
          right={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                exportStateAsJson(state);
                showToast({ type: 'success', message: 'JSON backup exported!' });
              }}
            >
              <Download size={14} /> Export
            </Button>
          }
        />
        <ListRow
          title="Import Backup (JSON)"
          subtitle="Restore from a previously exported MyStudy file"
          right={
            <>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                onChange={handleImport}
                className="hidden"
              />
              <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
                <Upload size={14} /> Import
              </Button>
            </>
          }
        />
        <ListRow
          title="Reset to Starter Data"
          subtitle="Restores the default example courses and notes"
          isLast
          right={
            <Button
              variant="danger"
              size="sm"
              onClick={async () => {
                await resetToStarterData();
                showToast({ type: 'info', message: 'Workspace reset to starter data' });
              }}
            >
              <RefreshCw size={14} /> Reset
            </Button>
          }
        />
      </ListGroup>
    </div>
  );
}

export default SettingsPage;
