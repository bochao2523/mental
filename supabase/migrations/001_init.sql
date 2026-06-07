-- mood_entries
create table if not exists public.mood_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  score smallint not null check (score between -10 and 10),
  unique (user_id, date)
);

-- goals
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null,
  tier text not null check (tier in ('basic', 'improve', 'bonus')),
  frequency text not null check (frequency in ('daily', 'once')),
  date date,
  created_at date not null,
  active boolean not null default true
);

-- daily_completions
create table if not exists public.daily_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  completed jsonb not null default '{}',
  unique (user_id, date)
);

alter table public.mood_entries enable row level security;
alter table public.goals enable row level security;
alter table public.daily_completions enable row level security;

create policy "mood_entries_select_own" on public.mood_entries for select using (auth.uid() = user_id);
create policy "mood_entries_insert_own" on public.mood_entries for insert with check (auth.uid() = user_id);
create policy "mood_entries_update_own" on public.mood_entries for update using (auth.uid() = user_id);
create policy "mood_entries_delete_own" on public.mood_entries for delete using (auth.uid() = user_id);

create policy "goals_select_own" on public.goals for select using (auth.uid() = user_id);
create policy "goals_insert_own" on public.goals for insert with check (auth.uid() = user_id);
create policy "goals_update_own" on public.goals for update using (auth.uid() = user_id);
create policy "goals_delete_own" on public.goals for delete using (auth.uid() = user_id);

create policy "daily_completions_select_own" on public.daily_completions for select using (auth.uid() = user_id);
create policy "daily_completions_insert_own" on public.daily_completions for insert with check (auth.uid() = user_id);
create policy "daily_completions_update_own" on public.daily_completions for update using (auth.uid() = user_id);
create policy "daily_completions_delete_own" on public.daily_completions for delete using (auth.uid() = user_id);
