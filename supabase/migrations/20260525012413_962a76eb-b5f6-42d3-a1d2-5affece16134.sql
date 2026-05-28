-- Create a function to check for the admin password in the request headers
CREATE OR REPLACE FUNCTION public.is_admin_password_correct()
RETURNS BOOLEAN AS $$
DECLARE
  req_headers JSON;
  admin_pass TEXT;
BEGIN
  -- Get headers from the current request setting
  req_headers := current_setting('request.headers', true)::json;
  admin_pass := req_headers->>'x-admin-password';
  
  -- Check if the password matches
  RETURN admin_pass = '20tezolin10';
EXCEPTION WHEN OTHERS THEN
  RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Update Products Policies
DROP POLICY IF EXISTS "Admins manage products" ON public.products;
CREATE POLICY "Admins manage products with password" 
ON public.products 
FOR ALL 
TO anon, authenticated
USING (public.is_admin_password_correct())
WITH CHECK (public.is_admin_password_correct());

-- Update Categories Policies
DROP POLICY IF EXISTS "Admins manage categories" ON public.categories;
CREATE POLICY "Admins manage categories with password" 
ON public.categories 
FOR ALL 
TO anon, authenticated
USING (public.is_admin_password_correct())
WITH CHECK (public.is_admin_password_correct());

-- Update Banners Policies
DROP POLICY IF EXISTS "Admins manage banners" ON public.banners;
CREATE POLICY "Admins manage banners with password" 
ON public.banners 
FOR ALL 
TO anon, authenticated
USING (public.is_admin_password_correct())
WITH CHECK (public.is_admin_password_correct());

-- Update Site Settings Policies
DROP POLICY IF EXISTS "Admins manage site_settings" ON public.site_settings;
CREATE POLICY "Admins manage site_settings with password" 
ON public.site_settings 
FOR ALL 
TO anon, authenticated
USING (public.is_admin_password_correct())
WITH CHECK (public.is_admin_password_correct());

-- Update Orders Policies
DROP POLICY IF EXISTS "Admins read orders" ON public.orders;
DROP POLICY IF EXISTS "Admins manage orders" ON public.orders;

CREATE POLICY "Admins manage orders with password" 
ON public.orders 
FOR ALL 
TO anon, authenticated
USING (public.is_admin_password_correct())
WITH CHECK (public.is_admin_password_correct());

-- Storage Policies for 'products', 'banners', 'orders' buckets
-- Note: Assuming the buckets already exist.

-- Products Bucket
CREATE POLICY "Admins manage products storage with password"
ON storage.objects
FOR ALL
TO anon, authenticated
USING (bucket_id = 'products' AND public.is_admin_password_correct())
WITH CHECK (bucket_id = 'products' AND public.is_admin_password_correct());

-- Banners Bucket
CREATE POLICY "Admins manage banners storage with password"
ON storage.objects
FOR ALL
TO anon, authenticated
USING (bucket_id = 'banners' AND public.is_admin_password_correct())
WITH CHECK (bucket_id = 'banners' AND public.is_admin_password_correct());

-- Orders Bucket (for viewing checkout photos)
CREATE POLICY "Admins manage orders storage with password"
ON storage.objects
FOR ALL
TO anon, authenticated
USING (bucket_id = 'orders' AND public.is_admin_password_correct())
WITH CHECK (bucket_id = 'orders' AND public.is_admin_password_correct());
