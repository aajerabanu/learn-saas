create table if not exists public.learning_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  profile jsonb not null check (jsonb_typeof(profile) = 'object')
);

alter table public.learning_profiles enable row level security;

drop policy if exists "Learners manage their own profile" on public.learning_profiles;
create policy "Learners manage their own profile"
on public.learning_profiles for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
