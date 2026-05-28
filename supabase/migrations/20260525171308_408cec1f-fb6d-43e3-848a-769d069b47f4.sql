-- 1. Tighten function permissions to resolve "Public/Signed-In Users Can Execute SECURITY DEFINER Function"
-- We revoke from PUBLIC (which includes anon and authenticated) and then grant back only what is necessary.

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.is_admin_password_correct() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin_password_correct() TO authenticated, service_role;

-- 2. Fix "Public Bucket Allows Listing"
-- For public buckets, we don't need a SELECT policy on storage.objects for public access via URL.
-- Removing the broad SELECT policy prevents unauthorized listing via the API.

DROP POLICY IF EXISTS "Public read products bucket" ON storage.objects;
DROP POLICY IF EXISTS "Public read banners bucket" ON storage.objects;
DROP POLICY IF EXISTS "Public read orders bucket" ON storage.objects;

-- If we want to allow authenticated users to list (e.g. in the admin panel), 
-- we can add a more specific policy or keep the admin one.
-- The existing "Admins manage ..." policies already cover authenticated admins.

-- Ensure "Admins manage ..." policies exist for all buckets if they were missing or broad
-- Products
DROP POLICY IF EXISTS "Admins manage products bucket" ON storage.objects;
CREATE POLICY "Admins manage products bucket" 
ON storage.objects FOR ALL 
TO authenticated 
USING (bucket_id = 'products' AND public.has_role(auth.uid(), 'admin')) 
WITH CHECK (bucket_id = 'products' AND public.has_role(auth.uid(), 'admin'));

-- Banners
DROP POLICY IF EXISTS "Admins manage banners storage" ON storage.objects;
CREATE POLICY "Admins manage banners storage" 
ON storage.objects FOR ALL 
TO authenticated 
USING (bucket_id = 'banners' AND public.has_role(auth.uid(), 'admin')) 
WITH CHECK (bucket_id = 'banners' AND public.has_role(auth.uid(), 'admin'));

-- Orders
DROP POLICY IF EXISTS "Admins manage orders storage" ON storage.objects;
CREATE POLICY "Admins manage orders storage" 
ON storage.objects FOR ALL 
TO authenticated 
USING (bucket_id = 'orders' AND public.has_role(auth.uid(), 'admin')) 
WITH CHECK (bucket_id = 'orders' AND public.has_role(auth.uid(), 'admin'));

-- Note: Customers can still upload to 'orders' if that's needed.
-- But the linter was complaining about SELECT (listing).
-- The "Anyone upload order images" or similar INSERT policy is fine.