// Clean Repository / Data Layer for /mystudy
// Primary backend recommendation: Supabase (Postgres + Auth + RLS) for relational sync.
// Includes full IndexedDB + localStorage offline fallback & JSON backup export/import.

import {
  createInitialData,
  DEFAULT_PUBLIC_SHOWCASE,
  DEFAULT_SETTINGS,
  DEFAULT_WEEKLY_GOALS,
} from './defaults';

const STORAGE_KEY = 'httptechnex_mystudy_v1';
const DB_NAME = 'httptechnex_mystudy_db';
const DB_STORE = 'state';

function isBrowser() {
  return typeof window !== 'undefined';
}

function openIDB() {
  if (!isBrowser() || !('indexedDB' in window)) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet(key) {
  const db = await openIDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(DB_STORE, 'readonly');
      const req = tx.objectStore(DB_STORE).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet(key, value) {
  const db = await openIDB();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export function isSupabaseConfigured() {
  return Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);
}

export function normalizeState(raw) {
  const base = createInitialData();
  if (!raw || typeof raw !== 'object') return base;
  return {
    version: 2,
    courses: Array.isArray(raw.courses) ? raw.courses : base.courses,
    topics: Array.isArray(raw.topics) ? raw.topics : base.topics,
    playlists: Array.isArray(raw.playlists) ? raw.playlists : [],
    notes: Array.isArray(raw.notes) ? raw.notes : base.notes,
    studySessions: Array.isArray(raw.studySessions) ? raw.studySessions : [],
    reminders: Array.isArray(raw.reminders) ? raw.reminders : [],
    settings: { ...DEFAULT_SETTINGS, ...(raw.settings || {}) },
    lastWatchedTopicId: raw.lastWatchedTopicId || null,
    // v2 collections
    videoNotes: Array.isArray(raw.videoNotes) ? raw.videoNotes : [],
    doubts: Array.isArray(raw.doubts) ? raw.doubts : [],
    flashcards: Array.isArray(raw.flashcards) ? raw.flashcards : base.flashcards,
    reviews: Array.isArray(raw.reviews) ? raw.reviews : [],
    weeklyGoals: { ...DEFAULT_WEEKLY_GOALS, ...(raw.weeklyGoals || {}) },
    manualFreezeDays: Array.isArray(raw.manualFreezeDays) ? raw.manualFreezeDays : [],
    dailyIntentions: raw.dailyIntentions && typeof raw.dailyIntentions === 'object' ? raw.dailyIntentions : {},
    dailyReflections: raw.dailyReflections && typeof raw.dailyReflections === 'object' ? raw.dailyReflections : {},
    snippets: Array.isArray(raw.snippets) ? raw.snippets : base.snippets,
    resources: Array.isArray(raw.resources) ? raw.resources : base.resources,
    projects: Array.isArray(raw.projects) ? raw.projects : base.projects,
    countdowns: Array.isArray(raw.countdowns) ? raw.countdowns : [],
    badgeUnlockDates:
      raw.badgeUnlockDates && typeof raw.badgeUnlockDates === 'object'
        ? raw.badgeUnlockDates
        : {},
    captures: Array.isArray(raw.captures) ? raw.captures : [],
    publicShowcase: { ...DEFAULT_PUBLIC_SHOWCASE, ...(raw.publicShowcase || {}) },
  };
}

export async function loadStudyState(userId = 'local') {
  const key = `${STORAGE_KEY}:${userId}`;
  // 1. Try IndexedDB first (larger quota for rich BlockNote docs)
  const idbData = await idbGet(key);
  if (idbData) return normalizeState(idbData);

  // 2. Fallback to localStorage
  if (isBrowser()) {
    try {
      const raw = window.localStorage.getItem(key) || window.localStorage.getItem(STORAGE_KEY);
      if (raw) return normalizeState(JSON.parse(raw));
    } catch {
      // Ignore malformed storage
    }
  }

  // 3. Seed starter workspace
  const initial = createInitialData();
  await saveStudyState(initial, userId);
  return initial;
}

export async function saveStudyState(state, userId = 'local') {
  const key = `${STORAGE_KEY}:${userId}`;
  await idbSet(key, state);
  if (isBrowser()) {
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Quota exceeded on localStorage — IndexedDB copy already persisted
    }
  }
}

export function exportStateAsJson(state) {
  const payload = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'HttpTechNex MyStudy',
      ...state,
    },
    null,
    2
  );
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mystudy-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseImportedJson(text) {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.courses)) {
    throw new Error('Invalid backup file: expected a MyStudy JSON export with courses array.');
  }
  return normalizeState(parsed);
}

export function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
