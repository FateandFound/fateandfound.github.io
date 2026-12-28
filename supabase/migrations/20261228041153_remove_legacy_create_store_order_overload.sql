-- The current 8-argument checkout RPC includes a default for p_shipping_rural
-- and is the only deployed checkout caller. Remove the obsolete 7-argument
-- overload to avoid ambiguous PostgREST resolution.
DROP FUNCTION IF EXISTS public.create_store_order(text,text,text,text,jsonb,text,jsonb);
