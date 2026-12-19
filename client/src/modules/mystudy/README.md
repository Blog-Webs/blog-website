# `/mystudy` — Private Personal Study Tracker & Learning Hub

Built with the Apple-style design system (`tokens.css`, `motion` spring presets, Lucide icons, Inter fallback, frosted glass macOS sidebar on desktop, iOS bottom tab bar on mobile).

## Architecture Choice
- **Primary Backend Recommendation:** **Supabase** (Postgres + Auth + Row Level Security) fits relational courses, topics, playlists, study sessions, and reminders natively with strict owner-only RLS policies on a generous free tier.
- **Offline-First Storage:** Full **IndexedDB + localStorage** persistence works out of the box with **JSON Export/Import** backup in **Settings**.
- **Auth Gate:** Uses the existing Google Sign-In (`AuthContext`) plus an offline local workspace unlock for local development.

## Optional Setup

### 1. Supabase Schema & RLS
1. Create a free project at [supabase.com](https://supabase.com).
2. Run [`docs/supabase_schema.sql`](./docs/supabase_schema.sql) in the SQL Editor.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `client/.env`.

### 2. Optional YouTube Data API v3 Key
- Embedded single videos and playlists work immediately via `youtube-nocookie.com` with **no API key**.
- Video titles are fetched automatically via YouTube's free oEmbed endpoint.
- To bulk-import playlist videos as individual topics:
  1. Open Google Cloud Console → APIs & Services → Library → enable **YouTube Data API v3**.
  2. Create an API key restricted to your domains.
  3. Set `VITE_YOUTUBE_API_KEY` in `client/.env`.

## Deployment (Vercel)
`client/vercel.json` already routes deep links like `/mystudy/course/:id` to `/index.html`, while excluding `/mystudy-manifest.webmanifest` and `/mystudy-sw.js` so PWA installation and notification click handling work cleanly.
