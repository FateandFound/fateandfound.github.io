-- Persistent, public arcade leaderboard. Player identity is a nickname; no email or profile data is exposed.
create table if not exists public.game_leaderboard_scores (
  id uuid primary key default gen_random_uuid(),
  sector text not null check (sector in ('storefront','admin','breezia')),
  game_id text not null check (game_id ~ '^[a-z0-9-]{2,48}$'),
  display_name text not null check (char_length(display_name) between 2 and 18),
  score integer not null check (score between 0 and 1000000),
  duration_ms integer not null check (duration_ms between 1000 and 3600000),
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists game_leaderboard_rank_idx
  on public.game_leaderboard_scores (sector, game_id, score desc, duration_ms asc, created_at asc);
create index if not exists game_leaderboard_recent_idx
  on public.game_leaderboard_scores (created_at desc);
alter table public.game_leaderboard_scores enable row level security;
drop policy if exists "Anyone can read arcade leaderboards" on public.game_leaderboard_scores;
create policy "Anyone can read arcade leaderboards"
  on public.game_leaderboard_scores for select to anon, authenticated using (true);
drop policy if exists "Players can submit their own arcade scores" on public.game_leaderboard_scores;
create policy "Players can submit their own arcade scores"
  on public.game_leaderboard_scores for insert to anon, authenticated
  with check (
    char_length(display_name) between 2 and 18
    and score between 0 and 1000000
    and duration_ms between 1000 and 3600000
    and (
      ((select auth.uid()) is null and user_id is null)
      or user_id = (select auth.uid())
    )
  );
revoke all on public.game_leaderboard_scores from public;
grant select, insert on public.game_leaderboard_scores to anon, authenticated;
grant all on public.game_leaderboard_scores to service_role;
