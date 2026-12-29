-- Additional management registers, kept separate from existing operational modules.
create table if not exists public.management_records (
 id uuid primary key default gen_random_uuid(),
 area text not null check (area in ('operations','planning','people','physical_swap','technology','executive','growth','finance_planning','reporting')),
 record_type text not null check (char_length(trim(record_type)) between 2 and 100),
 title text not null check (char_length(trim(title)) between 2 and 180),
 details text check (details is null or char_length(details) <= 4000),
 owner_name text check (owner_name is null or char_length(owner_name) <= 120),
 status text not null default 'Not started' check (status in ('Not started','In progress','Waiting','Needs review','Completed','On hold')),
 due_date date,
 amount numeric(12,2) check (amount is null or amount >= 0),
 location text check (location is null or char_length(location) <= 180),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists management_records_area_updated_idx on public.management_records(area,updated_at desc);
create index if not exists management_records_area_due_idx on public.management_records(area,due_date);
alter table public.management_records enable row level security;
drop policy if exists "Admins manage management records" on public.management_records;
create policy "Admins manage management records" on public.management_records for all to authenticated using (public.is_fate_found_admin()) with check (public.is_fate_found_admin());
revoke all on public.management_records from anon, authenticated;
grant select,insert,update,delete on public.management_records to authenticated;
grant all on public.management_records to service_role;
