-- Isolated Profile & Badges migration (UP) for Supabase Postgres.
-- Uses existing user_badges concept if already created (IF NOT EXISTS).

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text unique check (username = lower(username) and username ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null default '',
  bio text not null default '' check (char_length(bio) <= 160),
  avatar_url text not null default '',
  location text not null default '',
  links jsonb not null default '{}'::jsonb,
  pinned_badge_ids text[] not null default '{}',
  is_public boolean not null default false,
  public_fields jsonb not null default '{"avatar":true,"name":true,"bio":true,"badges":true,"heatmap":true,"courses":true}'::jsonb,
  allow_indexing boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_username_lower on public.profiles (lower(username));

alter table public.profiles enable row level security;

create policy "profiles_owner_all"
  on public.profiles
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Public read-only view exposing ONLY whitelisted columns when is_public = true
create or replace view public.public_profiles as
select
  username,
  case when (public_fields->>'name')::boolean is true then display_name else null end as display_name,
  case when (public_fields->>'bio')::boolean is true then bio else null end as bio,
  case when (public_fields->>'avatar')::boolean is true then avatar_url else null end as avatar_url,
  pinned_badge_ids,
  allow_indexing,
  public_fields,
  created_at
from public.profiles
where is_public = true and username is not null;

create table if not exists public.user_badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_id text not null,
  earned_at timestamptz not null default now(),
  source_event text not null default 'auto',
  unique (user_id, badge_id)
);

create index if not exists idx_user_badges_user on public.user_badges (user_id, earned_at desc);

alter table public.user_badges enable row level security;

create policy "user_badges_owner_all"
  on public.user_badges
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
