import { useRef } from 'react';
import { Download, RefreshCw, Upload } from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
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
  const { state, updateSettings, replaceAllState, resetToStarterData } = useMyStudy();
  const { showToast } = useToast();
  const fileRef = useRef(null);

  if (!state) return null;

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
          isLast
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
          isLast
          right={
            <Toggle
              checked={state.settings.autoMarkDoneOnEnd}
              onChange={(val) => updateSettings({ autoMarkDoneOnEnd: val })}
              ariaLabel="Auto-mark lesson done on video end"
            />
          }
        />
      </ListGroup>

      <ListGroup
        title="Data & Backup"
        footer={
          supabaseReady
            ? 'Supabase env variables detected. Run docs/supabase_schema.sql in your Supabase SQL Editor.'
            : 'Offline-first mode active (IndexedDB + localStorage). Export JSON regularly for cross-device backup.'
        }
      >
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
