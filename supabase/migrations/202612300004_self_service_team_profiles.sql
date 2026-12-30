-- Each authorised team member can edit only their own public profile.
alter table public.team_member_profiles
  add column if not exists public_role text,
  add column if not exists public_bio text,
  add column if not exists public_published boolean not null default false;

drop policy if exists "Public can view published team profiles" on public.team_member_profiles;
create policy "Public can view published team profiles"
  on public.team_member_profiles for select to anon, authenticated
  using (public_published = true);

update storage.buckets set public = true where id = 'team-avatars';
