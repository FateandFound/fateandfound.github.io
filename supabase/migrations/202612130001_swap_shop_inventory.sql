-- Dedicated Swap Shop stock. This is intentionally independent of public website products.
create table if not exists public.swap_shop_items (
 id uuid primary key default gen_random_uuid(),
 item_code text not null unique default ('SWP-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10))),
 item_name text not null check (length(trim(item_name)) between 1 and 140),
 description text,
 category text not null default 'Other',
 brand text,
 size text,
 colour text,
 condition text not null check (condition in ('New','Excellent','Very Good','Good','Fair','Poor')),
 photos text[] not null default '{}',
 received_at date not null default current_date,
 source_name text,
 source_contact text,
 seller_swap_record_id uuid references public.seller_swap_records(id) on delete set null,
 agreed_value numeric(10,2) check (agreed_value is null or agreed_value >= 0),
 status text not null default 'received' check (status in ('received','assessment','preparation','available','reserved','claimed','removed')),
 internal_notes text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists swap_shop_items_status_idx on public.swap_shop_items(status,received_at desc);
create index if not exists swap_shop_items_category_idx on public.swap_shop_items(category,size);
alter table public.swap_shop_items enable row level security;
drop policy if exists "Admins can manage Swap Shop inventory" on public.swap_shop_items;
create policy "Admins can manage Swap Shop inventory" on public.swap_shop_items
 for all to authenticated using (public.is_fate_found_admin()) with check (public.is_fate_found_admin());
revoke all on public.swap_shop_items from anon,authenticated;
grant select,insert,update,delete on public.swap_shop_items to authenticated;
grant all on public.swap_shop_items to service_role;

-- Keep Swap Shop photos in their own bucket, separate from public product photos.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('swap-shop-images','swap-shop-images',true,10485760,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true,file_size_limit=10485760,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "Admins manage Swap Shop photos" on storage.objects;
create policy "Admins manage Swap Shop photos" on storage.objects
 for all to authenticated using (bucket_id='swap-shop-images' and public.is_fate_found_admin())
 with check (bucket_id='swap-shop-images' and public.is_fate_found_admin());

-- Remove the old intake-to-website-product relationship. Preserve any legacy value as text for audit.
alter table public.clothing_intake add column if not exists legacy_product_reference text;
do $$
begin
 if exists (select 1 from information_schema.columns where table_schema='public' and table_name='clothing_intake' and column_name='product_id') then
  update public.clothing_intake set legacy_product_reference=product_id::text where product_id is not null and legacy_product_reference is null;
  alter table public.clothing_intake drop column product_id;
 end if;
end $$;
