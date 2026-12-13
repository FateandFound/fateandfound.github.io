-- Keep one-off online stock counts in sync with sales and reject checkout at zero stock.
create or replace function public.sync_online_product_stock_quantity()
returns trigger language plpgsql set search_path = '' as $$
begin
 if new.stock_status='sold' then
  new.stock_quantity:=0;
 elsif old.stock_status='sold' and new.stock_status='available' and new.stock_quantity=0 then
  new.stock_quantity:=1;
 end if;
 return new;
end $$;
drop trigger if exists products_sync_stock_quantity on public.products;
create trigger products_sync_stock_quantity before update of stock_status,stock_quantity on public.products for each row execute function public.sync_online_product_stock_quantity();
do $$
declare f record; d text;
begin
 for f in select p.oid from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='create_store_order' and p.pronargs in (7,8)
 loop
  d:=pg_get_functiondef(f.oid);
  d:=replace(d,'select id,name,coalesce(sale_price,price) as price,stock_status,is_published,weight_grams into v_product','select id,name,coalesce(sale_price,price) as price,stock_status,is_published,weight_grams,stock_quantity into v_product');
  d:=replace(d,'select id,name,coalesce(sale_price,price) as price,stock_status,is_published into v_product','select id,name,coalesce(sale_price,price) as price,stock_status,is_published,stock_quantity into v_product');
  d:=replace(d,'v_product.stock_status is distinct from ''available'' then','v_product.stock_status is distinct from ''available'' or coalesce(v_product.stock_quantity,0)<1 then');
  execute d;
 end loop;
end $$;