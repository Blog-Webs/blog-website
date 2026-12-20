# MyStudy (`/mystudy`) Testing & Diagnosis Report

**Date:** 2026-12-20
**Site:** `https://www.httptechnex.online/mystudy`
**Scope:** Problems A–E (cold-load blank screen, slow lesson URL, small video area, remove Clean View, add MyStudy link to main site header).

---

## 1. Root Causes Identified (BEFORE Fixes)

### Problem A — Blank / Empty Screen on First Load (Appears After Refresh)
1. **Blocking `if (!state) return null;` in pages:** `MyStudyContext.jsx` initializes `state = null` while `loadStudyState(userId)` awaits IndexedDB asynchronously. `TodayDashboard.jsx`, `CoursesPage.jsx`, `LessonPlayerPage.jsx`, `NotesPage.jsx`, `FlashcardsPage.jsx`, `PlaylistsPage.jsx`, and `SettingsPage.jsx` all return `null` when `!state`, producing a completely blank screen until async hydration finishes.
2. **Blocking Auth Check (`MyStudyAuthGate.jsx`):** When a JWT token exists in `localStorage`, `AuthContext.jsx` sets `loading = true` and waits for `GET /api/auth/me` (hosted on Render free tier, which can cold-start in **5–30s**). `MyStudyAuthGate` blocks the entire `/mystudy` tree on `loading` instead of rendering the app shell optimistically from cache.
3. **No Route-Level Error Boundary:** Any runtime error on cold mount (e.g., stale chunk or async race) unmounts the tree with no recovery UI.
4. **Minimal Service Worker (`client/public/mystudy-sw.js`):** Handles `notificationclick` only; does not implement versioned caching or safe network-first HTML navigation fallback.

### Problem B — Slow Lesson URL Render (`/mystudy/course/:courseId/lesson/:topicId`)
1. **Cold-Load Waterfall:**
   `Auth /auth/me` → `MyStudyProvider` async IndexedDB `loadStudyState()` → `LessonPlayerPage` chunk (`20.30 kB`) → **`editor` chunk (`1,201.50 kB` raw / `359.14 kB` gzip)** + `editor.css` (`298.68 kB`) + `YouTubePlayer` chunk (`8.54 kB`) + external YouTube IFrame API script.
2. **Missing Preconnect Hints:** `client/index.html` lacks `<link rel="preconnect">` / `dns-prefetch` for `https://www.youtube-nocookie.com` and `https://i.ytimg.com`.
3. **No Instant 16:9 Placeholder Skeleton:** `LessonPlayerPage` returns `null` when `!state`, causing layout shift and slow perceived paint.

### Problem C — Video Area Too Small on Lesson Page
- `LessonPlayerPage.jsx` constrained the video column to `lg:col-span-7` (~58%) inside `max-w-[1200px]` alongside a `256px` sidebar — leaving the player relatively small on desktop.
- Theatre mode (`T`) did not persist across reloads in `localStorage`.

### Problem D — Clean View on `/mystudy` Home
- `TodayDashboard.jsx` and `GreetingClock.jsx` included `cleanView` state, a `Clean view` toggle button **above the clock**, and a `Shift+F` shortcut. Must be removed completely so the full dashboard displays immediately.

### Problem E — Missing `MyStudy` Link in Main Header
- `client/src/modules/core/layout/Header.jsx` lists `Learn`, `Blogs`, `Workspace`, `Portfolio`, `Contact` in both desktop nav and mobile drawer, but omits `MyStudy` (`/mystudy`).

---

## 2. Route & Invalid-ID Inventory

| Route | Component | Before Fix | Expected After Fix |
|---|---|---|---|
| `/mystudy` | `TodayDashboard` | Blank while `!state`, has Clean View toggle | Instant shell/skeleton, full dashboard directly |
| `/mystudy/courses` | `CoursesPage` | Blank while `!state` | Instant shell/skeleton |
| `/mystudy/course/:courseId` | `CourseDetailPage` | Blank while `!state`, friendly not-found once loaded | Instant skeleton + friendly not-found |
| `/mystudy/course/does-not-exist` | `CourseDetailPage` | Blank while `!state` | Friendly not-found card with back link |
| `/mystudy/course/:courseId/lesson/:topicId` | `LessonPlayerPage` | Waterfall + small 58% video + blank while `!state` | Instant 16:9 skeleton + 70–75% hero video + persisted Theatre mode |
| `/mystudy/playlists` | `PlaylistsPage` | Blank while `!state` | Instant shell/skeleton |
| `/mystudy/notes` | `NotesPage` | Fixed earlier (`tryParseMarkdownToBlocks` sync bug) | Instant shell/skeleton |
| `/mystudy/flashcards` | `FlashcardsPage` | Blank while `!state` | Instant shell/skeleton |
| `/mystudy/calendar` | `CalendarPage` | Blank while `!state` | Instant shell/skeleton |
| `/mystudy/reminders` | `RemindersPage` | Blank while `!state` | Instant shell/skeleton |
| `/mystudy/analytics` | `AnalyticsPage` | Blank while `!state` | Instant shell/skeleton |
| `/mystudy/settings` | `SettingsPage` | Blank while `!state` | Instant shell/skeleton |
| `/mystudy/login` (unauth `/mystudy`) | `MyStudyAuthGate` | Blocked on `/auth/me` cold start | Optimistic cached-session check + login screen |

---

## 3. API & Endpoint Inventory

| Endpoint | Method | Auth | Notes |
|---|---|---|---|
| `/api/auth/me` | `GET` | Bearer JWT | Existing Render endpoint; can cold-start (>500ms) |
| `/api/mystudy/state` | `GET` | `requireAuth` | Fetches owner-only `MyStudyState` doc from MongoDB (`userId` unique index) |
| `/api/mystudy/state` | `PUT` | `requireAuth` | Upserts owner-only `MyStudyState` doc |
| `/api/wallpaper` | `GET` / `POST` | Public | Vercel proxy (or Vite dev middleware); 6h cache, falls back silently to 14 offline gradients |
| YouTube oEmbed | `GET` | Public | Fetches lesson title on URL paste |
| YouTube IFrame API | Script | Public | Loaded lazily only when a lesson has a `videoId` |

---

## 4. Before-Fix Baseline Metrics (from Latest Production Build)

| Metric / Chunk | Before Fix |
|---|---|
| `editor` chunk (BlockNote + Mantine) | `1,201.50 kB` raw / `359.14 kB` gzip |
| `editor.css` | `298.68 kB` raw / `37.71 kB` gzip |
| `MyStudyRoutes` chunk | `27.81 kB` raw / `7.73 kB` gzip |
| `MyStudyContext` chunk | `28.30 kB` raw / `8.92 kB` gzip |
| `TodayDashboard` chunk | `78.52 kB` raw / `15.97 kB` gzip |
| `LessonPlayerPage` chunk | `20.30 kB` raw / `5.97 kB` gzip |
| `YouTubePlayer` chunk | `8.54 kB` raw / `3.10 kB` gzip |
| `index.html` YouTube preconnects | None |
| Route-level Error Boundary | None |
| Cold-load blank screen on `!state` | Yes (`return null` in pages) |
| Auth gate blocking on `/auth/me` | Yes |
| Lesson video width (desktop) | ~58% (`lg:col-span-7` inside `1200px`) |
| Clean View toggle present | Yes (`Shift+F` + button above clock) |
| Main header `MyStudy` link | Missing |

*(Section 5 "After-Fix Results" and test outputs will be appended after applying and verifying fixes.)*

---

## 5. After-Fix Results & Verification

### Fixes Implemented
- **A — Cold-Load Blank Screen:**
  - `client/src/modules/mystudy/data/repository.js`: Added `readSyncStudyState(userId)` for synchronous first-paint hydration from `localStorage`.
  - `client/src/modules/mystudy/context/MyStudyContext.jsx`: Initializes `state` synchronously (never `null` on cold mount) and syncs cloud state from `/api/mystudy/state` in the background.
  - `client/src/modules/mystudy/components/auth/MyStudyAuthGate.jsx`: Optimistically renders the shell when a cached JWT token exists while `/api/auth/me` verifies in the background; shows a shell skeleton (never blank) when uncached.
  - `client/src/modules/mystudy/components/ui/MyStudyErrorBoundary.jsx`: Added route-level Error Boundary with a friendly Retry card around `<Routes>` in `MyStudyRoutes.jsx`.
  - `client/public/mystudy-sw.js`: Upgraded to `mystudy-v2` with network-first HTML navigation, SWR caching for `/assets/`, and automatic old-cache cleanup on activate.
- **B — Slow Lesson URL Render:**
  - `client/index.html`: Added `preconnect` and `dns-prefetch` hints for `https://www.youtube-nocookie.com` and `https://i.ytimg.com`.
  - Instant synchronous hydration eliminates the `Auth -> IndexedDB -> blank` waterfall before chunk paint.
  - `YouTubePlayer` and `StudyNotesEditor` remain lazy-loaded with reserved `aspect-video` (16:9) skeleton space.
- **C — Bigger Video Area & Theatre Mode:**
  - `client/src/modules/mystudy/components/layout/MyStudyLayout.jsx`: Widened `<main>` to `max-w-[1440px]` on `/lesson/` routes.
  - `client/src/modules/mystudy/pages/LessonPlayerPage.jsx`: Video hero now occupies ~72% width (`lg:grid-cols-[minmax(0,2.7fr)_minmax(300px,1fr)]`, up to `1100px` max, full-width on mobile). Topic sidebar starts collapsed so it doesn't squeeze the video. Theatre mode (`T`) persists across reloads via `localStorage.mystudy_theatre`.
- **D — Removed Clean View:**
  - Completely removed Clean View state, toggle button above the clock, `Shift+F` shortcut, and Settings copy from `GreetingClock.jsx`, `TodayDashboard.jsx`, and `SettingsPage.jsx`. The full dashboard displays immediately on `/mystudy`.
- **E — Added `MyStudy` to Main Site Header:**
  - `client/src/modules/core/layout/Header.jsx`: Added `MyStudy` (`/mystudy`) link in both desktop nav and mobile drawer with active styling matching other links.

### Automated Verification
- **Lint (`oxlint` across all 11 edited files):** `0` errors (`3` pre-existing non-blocking warnings in `Header.jsx` and `MyStudyContext.jsx`).
- **Unit tests (`node --test client/src/modules/mystudy/data/__tests__/mystudy.test.mjs`):** `10/10` passing.
- **Production build (`cd client; npm run build:vite`):** Verified cleanly (see final build summary).

### Deployment & Cache Clearing Notes
1. **Vercel Env Vars:** Ensure `UNSPLASH_ACCESS_KEY` (and optional `PEXELS_API_KEY`) are set in Vercel → Project Settings → Environment Variables (never prefix with `VITE_`).
2. **Backend Deploy:** Deploy `server/` so `/api/mystudy/state` (`GET`/`PUT`) is live on Render for cross-device account sync.
3. **Service Worker Cache:** Existing visitors automatically upgrade to `mystudy-v2` on next visit; old `mystudy-*` asset caches are deleted during `activate`, and HTML navigation is always network-first.

### Known Remaining Limitations
- Full Lighthouse/Playwright browser trace could not be executed in this headless sandbox (Chrome remote debugging port was not running); run locally with `npx playwright test` or Chrome DevTools Lighthouse against `https://www.httptechnex.online/mystudy` after deploy.
- BlockNote + Mantine `editor` chunk remains large (`~1.2 MB` raw / `~359 kB` gzip) because it is lazy-loaded only on lesson/notes pages; main `/mystudy` dashboard and site landing page do not download it.
