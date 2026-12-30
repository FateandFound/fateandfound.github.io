-- Restrict the Founder & Our Story editor and unpublished founder content to the founder login only.
-- Public visitors can continue reading published content.
create policy "Founder story authenticated reads are founder-only for drafts"
  on public.founder_story as restrictive
  for select to authenticated
  using (
    is_published = true
    or lower(coalesce((select auth.jwt())->>'email','')) = 'fateandfound1@gmail.com'
  );

create policy "Only founder can update founder story"
  on public.founder_story as restrictive
  for update to authenticated
  using (lower(coalesce((select auth.jwt())->>'email','')) = 'fateandfound1@gmail.com')
  with check (lower(coalesce((select auth.jwt())->>'email','')) = 'fateandfound1@gmail.com');

create policy "Only founder can insert founder story"
  on public.founder_story as restrictive
  for insert to authenticated
  with check (lower(coalesce((select auth.jwt())->>'email','')) = 'fateandfound1@gmail.com');

create policy "Only founder can delete founder story"
  on public.founder_story as restrictive
  for delete to authenticated
  using (lower(coalesce((select auth.jwt())->>'email','')) = 'fateandfound1@gmail.com');
