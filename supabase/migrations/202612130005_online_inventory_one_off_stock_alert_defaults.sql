-- Low-stock alerts are opt-in for one-off garments; avoid warning on every single-piece listing.
alter table public.products alter column low_stock_threshold set default 0;
update public.products set low_stock_threshold=0 where low_stock_threshold=1;
revoke all on function public.log_product_inventory_change() from public, anon, authenticated;