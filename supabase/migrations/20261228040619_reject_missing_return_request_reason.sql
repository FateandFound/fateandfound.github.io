CREATE OR REPLACE FUNCTION public.submit_return_request(
  p_order_number text,
  p_customer_email text,
  p_order_item_id uuid,
  p_reason text,
  p_customer_details text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_order public.orders%rowtype;
  v_request_number text;
BEGIN
  IF length(trim(coalesce(p_order_number,''))) NOT BETWEEN 5 AND 40 THEN
    RAISE EXCEPTION 'Enter your order number.';
  END IF;
  IF length(trim(coalesce(p_customer_email,''))) NOT BETWEEN 5 AND 254
     OR position('@' IN p_customer_email)=0 THEN
    RAISE EXCEPTION 'Enter the email address used for your order.';
  END IF;
  IF p_reason IS NULL OR p_reason NOT IN ('wrong_item','not_as_described','damaged','change_of_mind','other') THEN
    RAISE EXCEPTION 'Choose a valid reason for your request.';
  END IF;
  IF length(trim(coalesce(p_customer_details,''))) NOT BETWEEN 10 AND 2000 THEN
    RAISE EXCEPTION 'Please provide between 10 and 2,000 characters of detail.';
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE upper(order_number)=upper(trim(p_order_number))
    AND lower(customer_email)=lower(trim(p_customer_email))
    AND payment_status='paid'
    AND order_status='completed';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'We could not match a completed, paid order with those details. Check your order number and email.';
  END IF;

  IF p_order_item_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.order_items
    WHERE id=p_order_item_id AND order_id=v_order.id
  ) THEN
    RAISE EXCEPTION 'The selected item does not belong to that order.';
  END IF;

  v_request_number := 'RET-' || to_char(now() at time zone 'UTC','YYMMDD') ||
    '-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));

  INSERT INTO public.return_requests(
    request_number,order_id,order_item_id,customer_name,customer_email,reason,customer_details
  )
  VALUES (
    v_request_number,v_order.id,p_order_item_id,v_order.customer_name,
    v_order.customer_email,p_reason,trim(p_customer_details)
  );

  RETURN v_request_number;
END;
$function$;
