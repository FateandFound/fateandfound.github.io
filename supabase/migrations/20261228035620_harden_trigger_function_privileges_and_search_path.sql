-- Trigger-only functions do not need direct API EXECUTE privileges.
-- Their triggers continue to invoke them as part of the triggering statement.
REVOKE ALL ON FUNCTION public.create_customer_profile() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.record_admin_notification() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.release_cancelled_order_stock() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;

-- This trigger only uses NEW and now(); an empty search_path is safe.
ALTER FUNCTION public.update_product_timestamp() SET search_path = '';
