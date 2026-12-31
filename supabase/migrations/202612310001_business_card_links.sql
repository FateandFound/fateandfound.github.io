create table if not exists public.business_card_links (
  id text primary key,
  title text not null,
  platform text not null default 'custom',
  handle text not null default '',
  href text not null default '',
  is_enabled boolean not null default true,
  is_coming_soon boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint business_card_links_https_or_empty check (href = '' or href ~ '^(https://|mailto:)')
);

alter table public.business_card_links enable row level security;

drop policy if exists "Public can read enabled business card links" on public.business_card_links;
create policy "Public can read enabled business card links"
on public.business_card_links for select to anon, authenticated
using (is_enabled = true or (select public.is_fate_found_admin()));

drop policy if exists "Fate Found admins can insert business card links" on public.business_card_links;
create policy "Fate Found admins can insert business card links"
on public.business_card_links for insert to authenticated
with check ((select public.is_fate_found_admin()));

drop policy if exists "Fate Found admins can update business card links" on public.business_card_links;
create policy "Fate Found admins can update business card links"
on public.business_card_links for update to authenticated
using ((select public.is_fate_found_admin()))
with check ((select public.is_fate_found_admin()));

drop policy if exists "Fate Found admins can delete business card links" on public.business_card_links;
create policy "Fate Found admins can delete business card links"
on public.business_card_links for delete to authenticated
using ((select public.is_fate_found_admin()));

grant select on public.business_card_links to anon, authenticated;
grant insert, update, delete on public.business_card_links to authenticated;

insert into public.business_card_links (id, title, platform, handle, href, is_enabled, is_coming_soon, sort_order)
values
  ('online-store', 'Shop Fate & Found Online', 'website', 'Fate & Found Online', 'https://fateandfound.github.io/', true, false, 10),
  ('swap-shop', 'Visit our Swap Shop', 'swap', '26 North Street, Palmerston North', 'https://www.google.com/maps/search/?api=1&query=26+North+Street+Palmerston+North', true, false, 20),
  ('contact', 'Contact Fate & Found', 'email', 'Fateandfound1@gmail.com', 'mailto:Fateandfound1@gmail.com', true, false, 30),
  ('meet-founder', 'Meet the Founder', 'founder', 'Our story', 'https://fateandfound.github.io/meet-the-founder/', true, false, 40),
  ('instagram', 'Instagram', 'instagram', '@fateandfound1', 'https://www.instagram.com/fateandfound1/', true, false, 50),
  ('facebook', 'Facebook', 'facebook', 'Fate & Found', 'https://www.facebook.com/p/Fate-found-61592854718625/', true, false, 60),
  ('tiktok', 'TikTok', 'tiktok', 'Coming soon', '', true, true, 70),
  ('youtube', 'YouTube', 'youtube', 'Coming soon', '', true, true, 80)
on conflict (id) do nothing;
