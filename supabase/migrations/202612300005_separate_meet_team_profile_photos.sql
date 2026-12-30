-- Store public Meet the Team photos separately from private account profile photos.
alter table public.team_member_profiles
  add column if not exists public_avatar_path text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('team-public-avatars', 'team-public-avatars', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
set public = true,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public can view Meet the Team photos" on storage.objects;
create policy "Public can view Meet the Team photos"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'team-public-avatars');

drop policy if exists "Admins upload own Meet the Team photos" on storage.objects;
create policy "Admins upload own Meet the Team photos"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'team-public-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_fate_found_admin())
  );

drop policy if exists "Admins update own Meet the Team photos" on storage.objects;
create policy "Admins update own Meet the Team photos"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'team-public-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_fate_found_admin())
  )
  with check (
    bucket_id = 'team-public-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_fate_found_admin())
  );

drop policy if exists "Admins delete own Meet the Team photos" on storage.objects;
create policy "Admins delete own Meet the Team photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'team-public-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_fate_found_admin())
  );
