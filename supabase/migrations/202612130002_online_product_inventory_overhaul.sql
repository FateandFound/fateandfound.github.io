-- Online shop inventory expansion. This deliberately does not touch Swap Shop inventory.
create sequence if not exists public.product_sku_sequence;
create or replace function public.generate_product_sku()
returns text language sql volatile set search_path = '' as $$
  select 'FF-' || lpad(nextval('public.product_sku_sequence')::text, 6, '0')
$$;
alter table public.products
 add column if not exists sku text,
 add column if not exists barcode text,
 add column if not exists colour text,
 add column if not exists material text,
 add column if not exists fit text,
 add column if not exists style text,
 add column if not exists acquisition_cost numeric(10,2),
 add column if not exists sale_price numeric(10,2),
 add column if not exists stock_quantity integer not null default 1,
 add column if not exists low_stock_threshold integer not null default 1,
 add column if not exists tags text[] not null default '{}',
 add column if not exists search_keywords text[] not null default '{}',
 add column if not exists seo_title text,
 add column if not exists seo_description text,
 add column if not exists is_featured boolean not null default false,
 add column if not exists scheduled_publish_at timestamptz,
 add column if not exists archived_at timestamptz,
 add column if not exists view_count bigint not null default 0;
update public.products set sku=public.generate_product_sku() where sku is null or btrim(sku)='';
create unique index if not exists products_sku_unique on public.products(sku);
create unique index if not exists products_barcode_unique on public.products(barcode) where barcode is not null and btrim(barcode)<>'';
alter table public.products alter column sku set default public.generate_product_sku();
alter table public.products alter column sku set not null;
do $$ begin
 alter table public.products add constraint products_acquisition_cost_nonnegative check (acquisition_cost is null or acquisition_cost>=0);
exception when duplicate_object then null; end $$;
do $$ begin
 alter table public.products add constraint products_sale_price_nonnegative check (sale_price is null or sale_price>=0);
exception when duplicate_object then null; end $$;
do $$ begin
 alter table public.products add constraint products_stock_quantity_nonnegative check (stock_quantity>=0);
exception when duplicate_object then null; end $$;
do $$ begin
 alter table public.products add constraint products_low_stock_threshold_nonnegative check (low_stock_threshold>=0);
exception when duplicate_object then null; end $$;
create table if not exists public.product_inventory_events (
 id uuid primary key default gen_random_uuid(),
 product_id uuid references public.products(id) on delete set null,
 product_sku text,
 product_name text not null,
 event_type text not null,
 previous_values jsonb,
 new_values jsonb,
 note text,
 changed_at timestamptz not null default now(),
 changed_by uuid
);
alter table public.product_inventory_events enable row level security;
drop policy if exists "Admins can view product inventory events" on public.product_inventory_events;
create policy "Admins can view product inventory events" on public.product_inventory_events for select to authenticated using (public.is_fate_found_admin());
drop policy if exists "Admins can insert product inventory events" on public.product_inventory_events;
create policy "Admins can insert product inventory events" on public.product_inventory_events for insert to authenticated with check (public.is_fate_found_admin());
grant select,insert on public.product_inventory_events to authenticated;
grant all on public.product_inventory_events to service_role;
create table if not exists public.product_taxonomy (
 id uuid primary key default gen_random_uuid(),
 taxonomy_type text not null check (taxonomy_type in ('category','brand')),
 label text not null,
 is_active boolean not null default true,
 display_order integer not null default 0,
 created_at timestamptz not null default now(),
 unique(taxonomy_type,label)
);
alter table public.product_taxonomy enable row level security;
drop policy if exists "Admins manage product taxonomy" on public.product_taxonomy;
create policy "Admins manage product taxonomy" on public.product_taxonomy for all to authenticated using (public.is_fate_found_admin()) with check (public.is_fate_found_admin());
grant select,insert,update,delete on public.product_taxonomy to authenticated;
grant all on public.product_taxonomy to service_role;
insert into public.product_taxonomy(taxonomy_type,label,display_order) values
 ('category','Tops',1),('category','Bottoms',2),('category','Dresses',3),('category','Knitwear',4),('category','Outerwear',5),('category','Shoes',6),('category','Accessories',7)
on conflict (taxonomy_type,label) do nothing;
insert into public.product_taxonomy(taxonomy_type,label)
select 'brand',btrim(brand) from public.products where brand is not null and btrim(brand)<>''
on conflict (taxonomy_type,label) do nothing;
create or replace function public.log_product_inventory_change()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_event text := 'updated'; v_old jsonb; v_new jsonb;
begin
 if tg_op='INSERT' then
  v_new:=to_jsonb(new);
  insert into public.product_inventory_events(product_id,product_sku,product_name,event_type,new_values,changed_by)
  values(new.id,new.sku,new.name,'created',v_new,auth.uid());
  return new;
 end if;
 v_old:=to_jsonb(old); v_new:=to_jsonb(new);
 if old.stock_status is distinct from new.stock_status or old.stock_quantity is distinct from new.stock_quantity then v_event:='stock_changed';
 elsif old.price is distinct from new.price or old.sale_price is distinct from new.sale_price then v_event:='price_changed';
 elsif old.is_published is distinct from new.is_published or old.archived_at is distinct from new.archived_at then v_event:='publication_changed'; end if;
 if v_old is distinct from v_new then
  insert into public.product_inventory_events(product_id,product_sku,product_name,event_type,previous_values,new_values,changed_by)
  values(new.id,new.sku,new.name,v_event,
   jsonb_build_object('stock_status',old.stock_status,'stock_quantity',old.stock_quantity,'price',old.price,'sale_price',old.sale_price,'is_published',old.is_published,'archived_at',old.archived_at),
   jsonb_build_object('stock_status',new.stock_status,'stock_quantity',new.stock_quantity,'price',new.price,'sale_price',new.sale_price,'is_published',new.is_published,'archived_at',new.archived_at),auth.uid());
 end if;
 return new;
end $$;
drop trigger if exists products_inventory_audit on public.products;
create trigger products_inventory_audit after insert or update on public.products for each row execute function public.log_product_inventory_change();
