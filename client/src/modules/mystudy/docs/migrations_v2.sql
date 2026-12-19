-- MyStudy v2 Migration: Extended tables for video notes, doubts, flashcards,
-- reviews, goals, recaps, freezes, badges, snippets, resources, projects,
-- countdowns, captures, and optional public showcase.
-- Run after supabase_schema.sql in Supabase SQL Editor.

create table if not exists public.mystudy_video_notes (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id text references public.mystudy_topics(id) on delete cascade,
  video_id text not null,
  seconds integer not null default 0,
  text text not null,
  created_at timestamptz default now()
);

create table if not exists public.mystudy_doubts (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text references public.mystudy_courses(id) on delete cascade,
  topic_id text references public.mystudy_topics(id) on delete cascade,
  video_id text default '',
  seconds integer default 0,
  text text not null,
  resolved boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.mystudy_flashcards (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text references public.mystudy_courses(id) on delete set null,
  topic_id text references public.mystudy_topics(id) on delete set null,
  front text not null,
  back text not null,
  tags text[] default '{}',
  ease numeric(4,2) default 2.50,
  interval_days integer default 0,
  repetitions integer default 0,
  due_at timestamptz default now(),
  created_at timestamptz default now()
);

create table if not exists public.mystudy_reviews (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  flashcard_id text references public.mystudy_flashcards(id) on delete cascade,
  rating integer not null check (rating between 1 and 4),
  reviewed_at timestamptz default now()
);

create table if not exists public.mystudy_goals (
  user_id uuid primary key references auth.users(id) on delete cascade,
  weekly_minutes integer default 300,
  weekly_topics integer default 5,
  weekly_cards integer default 50,
  freeze_enabled boolean default true,
  rest_weekdays integer[] default '{0}',
  updated_at timestamptz default now()
);

create table if not exists public.mystudy_snippets (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  language text default 'javascript',
  code text not null,
  tags text[] default '{}',
  created_at timestamptz default now()
);

create table if not exists public.mystudy_resources (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text references public.mystudy_courses(id) on delete set null,
  title text not null,
  url text not null,
  tags text[] default '{}',
  created_at timestamptz default now()
);

create table if not exists public.mystudy_projects (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text references public.mystudy_courses(id) on delete set null,
  title text not null,
  status text default 'todo' check (status in ('todo', 'learning', 'revising', 'done')),
  github_url text default '',
  notes text default '',
  checklist jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists public.mystudy_countdowns (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text references public.mystudy_courses(id) on delete set null,
  title text not null,
  target_date date not null,
  created_at timestamptz default now()
);

create table if not exists public.mystudy_captures (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text default 'note' check (kind in ('link', 'idea', 'todo', 'note')),
  content text not null,
  url text default '',
  done boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.mystudy_public_showcase (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean default false,
  display_name text default '',
  show_streak boolean default true,
  show_courses boolean default true,
  show_projects boolean default false,
  show_badges boolean default true,
  updated_at timestamptz default now()
);

-- Enable RLS on all v2 tables
alter table public.mystudy_video_notes enable row level security;
alter table public.mystudy_doubts enable row level security;
alter table public.mystudy_flashcards enable row level security;
alter table public.mystudy_reviews enable row level security;
alter table public.mystudy_goals enable row level security;
alter table public.mystudy_snippets enable row level security;
alter table public.mystudy_resources enable row level security;
alter table public.mystudy_projects enable row level security;
alter table public.mystudy_countdowns enable row level security;
alter table public.mystudy_captures enable row level security;
alter table public.mystudy_public_showcase enable row level security;

-- Owner-only policies
create policy "owner_video_notes" on public.mystudy_video_notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_doubts" on public.mystudy_doubts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_flashcards" on public.mystudy_flashcards for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_reviews" on public.mystudy_reviews for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_goals" on public.mystudy_goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_snippets" on public.mystudy_snippets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_resources" on public.mystudy_resources for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_projects" on public.mystudy_projects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_countdowns" on public.mystudy_countdowns for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_captures" on public.mystudy_captures for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_showcase" on public.mystudy_public_showcase for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "public_read_enabled_showcase" on public.mystudy_public_showcase for select using (enabled = true);
