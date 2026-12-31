drop policy if exists "Public can read enabled business card links" on public.business_card_links;

create policy "Anonymous visitors can read enabled business card links"
on public.business_card_links
for select
to anon
using (is_enabled = true);

create policy "Signed-in visitors can read enabled business card links"
on public.business_card_links
for select
to authenticated
using (is_enabled = true or (select public.is_fate_found_admin()));
