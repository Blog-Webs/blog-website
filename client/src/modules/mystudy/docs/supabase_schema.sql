-- Optional Supabase (Postgres + Auth + Row Level Security) Schema for /mystudy
-- Run this in the Supabase SQL Editor if you want cross-device cloud sync.

create table if not exists public.mystudy_courses (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  emoji text default '📚',
  color text default '#0071e3',
  target_date date,
  created_at timestamptz default now()
);

create table if not exists public.mystudy_topics (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null references public.mystudy_courses(id) on delete cascade,
  name text not null,
  video_url text default '',
  video_id text default '',
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'done')),
  sort_order integer not null default 0,
  last_timestamp integer not null default 0,
  time_spent_seconds integer not null default 0,
  due_date date,
  tags text[] default '{}',
  notes_blocks jsonb,
  notes_markdown text default '',
  updated_at timestamptz default now()
);

create table if not exists public.mystudy_playlists (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text references public.mystudy_courses(id) on delete set null,
  title text not null,
  playlist_url text not null,
  playlist_id text not null,
  completed_video_ids text[] default '{}',
  created_at timestamptz default now()
);

create table if not exists public.mystudy_notes (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  tags text[] default '{}',
  pinned boolean default false,
  blocks jsonb,
  markdown text default '',
  updated_at timestamptz default now()
);

create table if not exists public.mystudy_study_sessions (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  study_date date not null,
  minutes integer not null default 0,
  topic_id text references public.mystudy_topics(id) on delete set null,
  kind text not null default 'video',
  created_at timestamptz default now()
);

create table if not exists public.mystudy_reminders (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  remind_date date not null,
  remind_time text not null,
  repeat_rule text default 'none' check (repeat_rule in ('none', 'daily', 'weekly')),
  done boolean default false,
  course_id text references public.mystudy_courses(id) on delete set null,
  created_at timestamptz default now()
);

create table if not exists public.mystudy_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  daily_goal_minutes integer default 60,
  streak_threshold_minutes integer default 10,
  timezone text default 'Asia/Kolkata',
  theme text default 'system',
  nudge_time text default '20:00',
  notifications_enabled boolean default false,
  auto_mark_done_on_end boolean default true,
  updated_at timestamptz default now()
);

-- Enable Row Level Security (RLS) on every table
alter table public.mystudy_courses enable row level security;
alter table public.mystudy_topics enable row level security;
alter table public.mystudy_playlists enable row level security;
alter table public.mystudy_notes enable row level security;
alter table public.mystudy_study_sessions enable row level security;
alter table public.mystudy_reminders enable row level security;
alter table public.mystudy_settings enable row level security;

-- Owner-only policies: only the authenticated user can read or write their rows
create policy "owner_all_courses" on public.mystudy_courses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_all_topics" on public.mystudy_topics for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_all_playlists" on public.mystudy_playlists for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_all_notes" on public.mystudy_notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_all_sessions" on public.mystudy_study_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_all_reminders" on public.mystudy_reminders for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_all_settings" on public.mystudy_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
