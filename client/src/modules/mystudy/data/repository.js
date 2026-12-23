// Clean Repository / Data Layer for /mystudy
// Primary backend recommendation: Supabase (Postgres + Auth + RLS) for relational sync.
// Includes full IndexedDB + localStorage offline fallback & JSON backup export/import.

import api, { getToken } from '../../core/api/client';
import {
  createInitialData,
  DEFAULT_PUBLIC_SHOWCASE,
  DEFAULT_SETTINGS,
  DEFAULT_WEEKLY_GOALS,
} from './defaults';
import { DEFAULT_PROFILE } from './profile';

const STORAGE_KEY = 'httptechnex_mystudy_v2';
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
    profile: {
      ...DEFAULT_PROFILE,
      ...(raw.profile || {}),
      links: { ...DEFAULT_PROFILE.links, ...(raw.profile?.links || {}) },
      publicFields: { ...DEFAULT_PROFILE.publicFields, ...(raw.profile?.publicFields || {}) },
    },
    publicShowcase: { ...DEFAULT_PUBLIC_SHOWCASE, ...(raw.publicShowcase || {}) },
  };
}

/**
 * Synchronous initial read from localStorage so React renders immediately on
 * first paint with zero blank/null flash. Falls back to an empty workspace.
 */
export function readSyncStudyState(userId = 'local') {
  if (isBrowser()) {
    try {
      const key = `${STORAGE_KEY}:${userId}`;
      const raw = window.localStorage.getItem(key);
      if (raw) return normalizeState(JSON.parse(raw));
    } catch {
      // Ignore malformed storage
    }
  }
  return createInitialData();
}

export async function loadStudyState(userId = 'local') {
  const key = `${STORAGE_KEY}:${userId}`;
  // 1. Try IndexedDB first (larger quota for rich BlockNote docs)
  const idbData = await idbGet(key);
  if (idbData) return normalizeState(idbData);

  // 2. Fallback to localStorage
  if (isBrowser()) {
    try {
      const raw = window.localStorage.getItem(key);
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

export function hasStudyData(state) {
  if (!state) return false;
  return Boolean(
    (state.courses?.length || 0) > 0 ||
    (state.topics?.length || 0) > 0 ||
    (state.notes?.length || 0) > 0 ||
    (state.flashcards?.length || 0) > 0 ||
    (state.studySessions?.length || 0) > 0 ||
    (state.playlists?.length || 0) > 0 ||
    (state.reminders?.length || 0) > 0 ||
    (state.snippets?.length || 0) > 0 ||
    (state.resources?.length || 0) > 0 ||
    (state.projects?.length || 0) > 0 ||
    (state.countdowns?.length || 0) > 0 ||
    (state.captures?.length || 0) > 0
  );
}

/**
 * Fetch authenticated user's synced workspace from MongoDB (/api/mystudy/state).
 * Uses cache-busting param to bypass axios 30s GET cache.
 */
export async function fetchCloudStudyState() {
  if (!getToken()) return null;
  try {
    const { data } = await api.get('/mystudy/state', { params: { _t: Date.now() } });
    if (!data?.state) return { state: null, updatedAt: null };
    return {
      state: normalizeState(data.state),
      updatedAt: data.updatedAt || null,
    };
  } catch (err) {
    console.warn('[MyStudy Sync] Failed to fetch cloud state:', err?.response?.status || err?.message);
    return null;
  }
}

/**
 * Push authenticated user's workspace to MongoDB (/api/mystudy/state).
 */
export async function saveCloudStudyState(state) {
  if (!getToken() || !state) return false;
  try {
    const updatedAt = state.updatedAt || new Date().toISOString();
    await api.put('/mystudy/state', { state, updatedAt });
    return true;
  } catch (err) {
    console.warn('[MyStudy Sync] Failed to save cloud state:', err?.response?.status || err?.message);
    return false;
  }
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
