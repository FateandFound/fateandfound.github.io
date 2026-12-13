-- Automatically publish scheduled online listings when their publish time arrives.
create or replace function public.publish_scheduled_online_products()
returns integer language plpgsql security definer set search_path = '' as $$
declare affected integer;
begin
 update public.products
 set is_published=true,scheduled_publish_at=null,updated_at=now()
 where scheduled_publish_at is not null
   and scheduled_publish_at<=now()
   and is_published=false
   and archived_at is null
   and stock_status<>'sold';
 get diagnostics affected = row_count;
 return affected;
end $$;
revoke all on function public.publish_scheduled_online_products() from public,anon,authenticated;
do $$
declare j record;
begin
 for j in select jobid from cron.job where jobname='publish-scheduled-online-products' loop
  perform cron.unschedule(j.jobid);
 end loop;
 perform cron.schedule('publish-scheduled-online-products','* * * * *','select public.publish_scheduled_online_products();');
end $$;