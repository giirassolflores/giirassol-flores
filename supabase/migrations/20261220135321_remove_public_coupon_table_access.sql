REVOKE SELECT ON public.coupons FROM PUBLIC,anon;
REVOKE SELECT (id,code,discount_type,discount_value,minimum_order_amount,starts_at,ends_at,usage_limit,usage_count,active,customer_phone,created_at) ON public.coupons FROM PUBLIC,anon;
DROP POLICY IF EXISTS "Public can view active coupons" ON public.coupons;
