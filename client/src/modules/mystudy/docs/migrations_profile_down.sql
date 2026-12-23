-- Down-migration (DOWN) to cleanly remove profile & user_badges objects if needed.

drop policy if exists "user_badges_owner_all" on public.user_badges;
drop index if exists idx_user_badges_user;
drop table if exists public.user_badges;

drop view if exists public.public_profiles;
drop policy if exists "profiles_owner_all" on public.profiles;
drop index if exists idx_profiles_username_lower;
drop table if exists public.profiles;
