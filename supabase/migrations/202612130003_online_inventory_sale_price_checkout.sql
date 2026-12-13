-- Ensure sale pricing used by the online catalogue is the same price charged by checkout.
do $$
declare f record; d text;
begin
 for f in select p.oid from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='create_store_order' and p.pronargs in (7,8)
 loop
  d:=pg_get_functiondef(f.oid);
  d:=replace(d,'select id,name,price,stock_status,is_published,weight_grams into v_product','select id,name,coalesce(sale_price,price) as price,stock_status,is_published,weight_grams into v_product');
  d:=replace(d,'select id,name,price into v_product','select id,name,coalesce(sale_price,price) as price into v_product');
  d:=replace(d,'select id,name,price,weight_grams into v_product','select id,name,coalesce(sale_price,price) as price,weight_grams into v_product');
  execute d;
 end loop;
end $$;
do $$ begin
 alter table public.products add constraint products_sale_price_not_above_regular check (sale_price is null or sale_price <= price);
exception when duplicate_object then null; end $$;