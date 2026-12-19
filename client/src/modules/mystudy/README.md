# `/mystudy` — Private Personal Study Tracker & Learning Hub (v2)

Built with the Apple-style design system (`tokens.css`, `motion` spring presets, Lucide icons, Inter fallback, frosted glass macOS sidebar on desktop, iOS bottom tab bar on mobile).

## Features (Phases 1–7)
- **Phase 1 — Video & Timestamp Tools:** `youtube-nocookie.com` player remembering position, speed & volume per video, timestamped notes (`N`), doubt flags (`D`) with resolved toggle, and A/B loop range bar.
- **Phase 2 — Spaced Repetition Flashcards (`/mystudy/flashcards`):** SM-2 algorithm, 3D spring flip card, keyboard review (`Space`, `1–4`), `Q:: A::` Markdown import/export, session summary, and due-card badges.
- **Phase 3 — Goals, Recap & Streak Protection (`/mystudy/recap`):** Weekly targets with Activity Rings, automatic free weekly streak freeze (with `"Freeze used"` indicator), planned rest days, daily intention (`"Today I will..."`), end-of-day reflection with mood/energy (1–5), and printable recap view.
- **Phase 4 — Analytics (`/mystudy/analytics`):** Animated Apple-style charts by course, weekday, and time of day; avg session length; retention rate; `7d/30d/90d/Year` selector; **Export CSV** (Power BI / Python ready).
- **Phase 5 — Learning Tools (`/mystudy/tools`):** Sequential course roadmap with unlock states, code snippet vault, resource library with favicons, project tracker, doubts resolver, Feynman note template, and expanded `Cmd/Ctrl+K` search.
- **Phase 6 — Motivation & Focus (`/mystudy/badges`, `/mystudy/kanban`):** Milestone badges gallery, exam/interview countdowns with suggested daily pace, drag-and-drop Kanban board (`To Do / Learning / Revising / Done`), and Focus / Theatre mode.
- **Phase 7 — Productivity, Backup & Sharing:** Quick Capture floating button (`Cmd/Ctrl+Shift+N`), keyboard shortcuts guide (`?`), `.ics` calendar export, JSON & Markdown full backup/import, PWA manifest + service worker, and optional read-only public showcase (`/mystudy/public`, OFF by default).

## Keyboard Shortcuts
- `Cmd/Ctrl + K` — Global search
- `Cmd/Ctrl + \` — Toggle desktop sidebar
- `Cmd/Ctrl + Shift + N` — Quick capture
- `N` / `D` — Add timestamp note / flag doubt (video page)
- `Space` / `1–4` — Flip / rate flashcard
- `?` — Show keyboard shortcuts sheet
- `Esc` — Close modal or sheet

## Supabase Setup (Optional Cross-Device Sync)
1. Run [`docs/supabase_schema.sql`](./docs/supabase_schema.sql) in Supabase SQL Editor.
2. Run [`docs/migrations_v2.sql`](./docs/migrations_v2.sql) for all v2 tables & owner-only RLS policies.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `client/.env`.

## Unit Tests
```bash
node --test client/src/modules/mystudy/data/__tests__/mystudy.test.mjs
```
