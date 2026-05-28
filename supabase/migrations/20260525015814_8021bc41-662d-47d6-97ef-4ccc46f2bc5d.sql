-- Fix: revoke EXECUTE on SECURITY DEFINER is_admin() from public roles
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO service_role;

-- Fix: remove overly permissive "Public insert orders" policy (WITH CHECK true).
-- The "Anyone create orders" policy already allows order creation with a
-- stricter check (items array must be non-empty).
DROP POLICY IF EXISTS "Public insert orders" ON public.orders;

-- Cleanup: remove redundant duplicate public SELECT policies (keep one each).
DROP POLICY IF EXISTS "Public read products" ON public.products;
DROP POLICY IF EXISTS "Public read categories" ON public.categories;
DROP POLICY IF EXISTS "Public read banners" ON public.banners;