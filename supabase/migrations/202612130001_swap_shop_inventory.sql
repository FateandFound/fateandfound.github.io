-- Independent Swap Shop inventory. Never linked to public.products.
create table if not exists public.swap_shop_inventory (
  id uuid primary key default gen_random_uuid(),
  item_code text not null unique default ('SW-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  brand text,
  size text,
  make text,
  item_description text not null check (length(btrim(item_description)) between 1 and 2000),
  category text,
  item_condition text check (item_condition is null or item_condition in ('New','Excellent','Very Good','Good','Fair','Poor')),
  estimated_value numeric check (estimated_value is null or estimated_value >= 0),
  agreed_value numeric check (agreed_value is null or agreed_value >= 0),
  status text not null default 'received' check (status in ('received','awaiting_assessment','being_prepared','available','reserved','swapped_claimed','removed')),
  photo_paths text[] not null default '{}',
  intake_reference text,
  internal_notes text,
  received_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists swap_shop_inventory_status_idx on public.swap_shop_inventory(status);
create index if not exists swap_shop_inventory_item_code_idx on public.swap_shop_inventory(item_code);
create index if not exists swap_shop_inventory_brand_idx on public.swap_shop_inventory(brand);
create index if not exists swap_shop_inventory_size_idx on public.swap_shop_inventory(size);

create table if not exists public.swap_shop_inventory_events (
  id uuid primary key default gen_random_uuid(),
  inventory_item_id uuid not null references public.swap_shop_inventory(id) on delete cascade,
  event_type text not null check (event_type in ('created','updated','status_changed','photo_added','photo_removed')),
  previous_status text,
  new_status text,
  note text,
  changed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists swap_shop_inventory_events_item_created_idx
  on public.swap_shop_inventory_events(inventory_item_id, created_at desc);

alter table public.swap_shop_inventory enable row level security;
alter table public.swap_shop_inventory_events enable row level security;

drop policy if exists "Admins manage swap shop inventory" on public.swap_shop_inventory;
create policy "Admins manage swap shop inventory" on public.swap_shop_inventory
  for all to authenticated using ((select public.is_fate_found_admin()))
  with check ((select public.is_fate_found_admin()));

drop policy if exists "Admins view swap shop inventory history" on public.swap_shop_inventory_events;
create policy "Admins view swap shop inventory history" on public.swap_shop_inventory_events
  for select to authenticated using ((select public.is_fate_found_admin()));
drop policy if exists "Admins create swap shop inventory history" on public.swap_shop_inventory_events;
create policy "Admins create swap shop inventory history" on public.swap_shop_inventory_events
  for insert to authenticated with check ((select public.is_fate_found_admin()));

revoke all on public.swap_shop_inventory from anon, authenticated;
grant select, insert, update on public.swap_shop_inventory to authenticated;
grant all on public.swap_shop_inventory to service_role;
revoke all on public.swap_shop_inventory_events from anon, authenticated;
grant select on public.swap_shop_inventory_events to authenticated;
grant all on public.swap_shop_inventory_events to service_role;

create or replace function public.set_swap_shop_inventory_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  new.updated_at = now();
  return new;
end;
$function$;

create or replace function public.log_swap_shop_inventory_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  event_kind text;
begin
  if tg_op = 'INSERT' then
    insert into public.swap_shop_inventory_events
      (inventory_item_id, event_type, new_status, note, changed_by)
    values
      (new.id, 'created', new.status, 'Inventory item created', auth.uid());
    return new;
  end if;

  if old.status is distinct from new.status then
    insert into public.swap_shop_inventory_events
      (inventory_item_id, event_type, previous_status, new_status, changed_by)
    values (new.id, 'status_changed', old.status, new.status, auth.uid());
  end if;

  if old.photo_paths is distinct from new.photo_paths then
    if cardinality(new.photo_paths) < cardinality(old.photo_paths) then
      event_kind := 'photo_removed';
    else
      event_kind := 'photo_added';
    end if;
    insert into public.swap_shop_inventory_events
      (inventory_item_id, event_type, previous_status, new_status, note, changed_by)
    values (new.id, event_kind, old.status, new.status, 'Item photos changed', auth.uid());
  end if;

  if old.status is not distinct from new.status
     and old.photo_paths is not distinct from new.photo_paths then
    insert into public.swap_shop_inventory_events
      (inventory_item_id, event_type, previous_status, new_status, note, changed_by)
    values (new.id, 'updated', old.status, new.status, null, auth.uid());
  end if;
  return new;
end;
$function$;

revoke all on function public.set_swap_shop_inventory_updated_at() from public, anon, authenticated;
revoke all on function public.log_swap_shop_inventory_event() from public, anon, authenticated;

drop trigger if exists set_swap_shop_inventory_updated_at on public.swap_shop_inventory;
create trigger set_swap_shop_inventory_updated_at
  before update on public.swap_shop_inventory
  for each row execute function public.set_swap_shop_inventory_updated_at();

drop trigger if exists log_swap_shop_inventory_event on public.swap_shop_inventory;
create trigger log_swap_shop_inventory_event
  after insert or update on public.swap_shop_inventory
  for each row execute function public.log_swap_shop_inventory_event();

-- Private photo storage; the dashboard creates short-lived signed URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('swap-shop-inventory', 'swap-shop-inventory', false, 10485760,
        array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update
set name = excluded.name, public = false, file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins manage swap shop inventory photos" on storage.objects;
create policy "Admins manage swap shop inventory photos" on storage.objects
  for all to authenticated
  using (bucket_id = 'swap-shop-inventory' and (select public.is_fate_found_admin()))
  with check (bucket_id = 'swap-shop-inventory' and (select public.is_fate_found_admin()));
